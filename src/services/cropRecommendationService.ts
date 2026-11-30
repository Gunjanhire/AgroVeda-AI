import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  CURATED_CROP_DATASET,
  CropRequirementProfile,
  GrowingSeason,
  IrrigationTier,
  NumericRange,
} from '../data/cropsDataset';

export interface CropRecommendationInput {
  nitrogen: number | null;
  phosphorus: number | null;
  potassium: number | null;
  soilPh: number | null;
  temperature: number | null;
  humidity: number | null;
  /** Seasonal rainfall expectation in mm (never assumed as 0 if missing) */
  rainfallMm: number | null;
  /** Optional live 7-day forecast precipitation sum (mm) from WeatherContext for field advisories */
  forecastRain7dMm?: number | null;
  soilType: string | null;
  irrigationMethod: string | null;
  season: GrowingSeason;
  state: string | null;
  district: string | null;
  village: string | null;
  landAreaAcres: number | null;
  currentCrops: string | null;
}

export type SuitabilityLabel = 'Excellent' | 'Good' | 'Moderate' | 'Low';
export type CompatibilityLevel = 'High' | 'Moderate' | 'Low' | 'Incomplete';
export type FactorMatchStatus = 'match' | 'partial' | 'mismatch' | 'missing';

export interface FactorEvaluationDetail {
  key: string;
  label: string;
  inputDisplay: string;
  referenceDisplay: string;
  status: FactorMatchStatus;
  weight: number;
  earned: number;
  note: string;
}

export interface CropSuitabilityResult {
  crop: CropRequirementProfile;
  suitabilityScore: number;
  suitabilityLabel: SuitabilityLabel;
  soilCompatibility: CompatibilityLevel;
  soilCompatibilityNote: string;
  weatherCompatibility: CompatibilityLevel;
  weatherCompatibilityNote: string;
  reasons: string[];
  unsuitableConditions: string[];
  precautions: string[];
  factorBreakdown: FactorEvaluationDetail[];
  /** Number of hard biological incompatibilities (e.g. extreme pH/temp outside tolerable bounds) */
  severeMismatchCount: number;
}

export interface CropRecommendationRunResult {
  recommendations: CropSuitabilityResult[];
  allEvaluated: CropSuitabilityResult[];
  noSuitableCrops: boolean;
  noSuitableReason: string | null;
  dataCompletenessPct: number;
  isDataIncomplete: boolean;
  missingFields: string[];
  criticalMissingFields: string[];
  evaluatedAt: string;
  inputSnapshot: CropRecommendationInput;
}

export interface SavedCropRecommendationRecord {
  id: string;
  user_id: string;
  crop_name: string;
  suitability_score: number;
  recommendation_reasons: string[];
  input_snapshot: Partial<CropRecommendationInput> & {
    suitabilityLabel?: SuitabilityLabel;
    cropId?: string;
    precautions?: string[];
    unsuitableConditions?: string[];
    dataCompletenessPct?: number;
    isDataIncomplete?: boolean;
  };
  created_at: string;
}

const FACTOR_WEIGHTS = {
  soilPh: 14,
  nitrogen: 7,
  phosphorus: 6,
  potassium: 6,
  soilType: 15,
  temperature: 15,
  humidity: 7,
  rainfallMm: 10,
  irrigation: 10,
  season: 10,
} as const;

const TOTAL_MAX_WEIGHT = 100;

function isValidNumber(val: number | null | undefined): val is number {
  return typeof val === 'number' && !Number.isNaN(val) && Number.isFinite(val);
}

function classifyIrrigationTier(method: string | null): IrrigationTier | null {
  if (!method || !method.trim()) return null;
  const lower = method.toLowerCase();
  if (lower.includes('rainfed') || lower.includes('monsoon')) {
    return 'rainfed';
  }
  if (lower.includes('sprinkler')) {
    return 'supplemental';
  }
  return 'assured';
}

/**
 * Scores a numeric value smoothly against an ideal and tolerable range:
 * - Within [idealMin, idealMax] => 1.0
 * - Within tolerable zone => linear taper between 0.45 and 0.95
 * - Beyond tolerable zone => rapid decay toward 0 (never negative)
 */
function scoreNumericRange(
  value: number,
  range: NumericRange
): { ratio: number; status: 'match' | 'partial' | 'mismatch'; direction: 'low' | 'ideal' | 'high'; severe: boolean } {
  if (value >= range.idealMin && value <= range.idealMax) {
    return { ratio: 1, status: 'match', direction: 'ideal', severe: false };
  }

  if (value < range.idealMin) {
    if (value >= range.tolerableMin) {
      const span = Math.max(0.001, range.idealMin - range.tolerableMin);
      const closeness = (value - range.tolerableMin) / span;
      return {
        ratio: 0.48 + closeness * 0.44,
        status: 'partial',
        direction: 'low',
        severe: false,
      };
    }
    const deficit = range.tolerableMin - value;
    const outerSpan = Math.max(1, range.idealMin - range.tolerableMin);
    const ratio = Math.max(0, 0.32 * Math.exp(-deficit / outerSpan));
    return {
      ratio,
      status: 'mismatch',
      direction: 'low',
      severe: deficit > outerSpan * 0.65,
    };
  }

  // value > range.idealMax
  if (value <= range.tolerableMax) {
    const span = Math.max(0.001, range.tolerableMax - range.idealMax);
    const closeness = (range.tolerableMax - value) / span;
    return {
      ratio: 0.48 + closeness * 0.44,
      status: 'partial',
      direction: 'high',
      severe: false,
    };
  }

  const excess = value - range.tolerableMax;
  const outerSpan = Math.max(1, range.tolerableMax - range.idealMax);
  const ratio = Math.max(0, 0.32 * Math.exp(-excess / outerSpan));
  return {
    ratio,
    status: 'mismatch',
    direction: 'high',
    severe: excess > outerSpan * 0.65,
  };
}

function getSuitabilityLabel(score: number): SuitabilityLabel {
  if (score >= 80) return 'Excellent';
  if (score >= 65) return 'Good';
  if (score >= 45) return 'Moderate';
  return 'Low';
}

function toCompatibilityLevel(earned: number, possible: number): CompatibilityLevel {
  if (possible <= 0) return 'Incomplete';
  const pct = (earned / possible) * 100;
  if (pct >= 76) return 'High';
  if (pct >= 50) return 'Moderate';
  return 'Low';
}

function normalizeCropTokens(currentCrops: string | null): string[] {
  if (!currentCrops) return [];
  return currentCrops
    .toLowerCase()
    .split(/[,;/&]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Transparent, deterministic, rule-based crop suitability evaluator.
 * - Never generates random scores.
 * - Never treats missing soil/weather/farm inputs as zero.
 * - Normalizes weights strictly across available factors and reports completeness transparently.
 */
export function evaluateCropRecommendations(
  input: CropRecommendationInput,
  dataset: CropRequirementProfile[] = CURATED_CROP_DATASET
): CropRecommendationRunResult {
  const missingFields: string[] = [];
  const criticalMissingFields: string[] = [];

  if (!isValidNumber(input.nitrogen)) {
    missingFields.push('Soil Nitrogen (N)');
    criticalMissingFields.push('Soil Nitrogen (N)');
  }
  if (!isValidNumber(input.phosphorus)) {
    missingFields.push('Soil Phosphorus (P)');
    criticalMissingFields.push('Soil Phosphorus (P)');
  }
  if (!isValidNumber(input.potassium)) {
    missingFields.push('Soil Potassium (K)');
    criticalMissingFields.push('Soil Potassium (K)');
  }
  if (!isValidNumber(input.soilPh)) {
    missingFields.push('Soil pH');
    criticalMissingFields.push('Soil pH');
  }
  if (!input.soilType?.trim()) {
    missingFields.push('Soil Type');
    criticalMissingFields.push('Soil Type');
  }
  if (!isValidNumber(input.temperature)) {
    missingFields.push('Temperature');
    criticalMissingFields.push('Temperature');
  }
  if (!isValidNumber(input.humidity)) {
    missingFields.push('Humidity');
  }
  if (!isValidNumber(input.rainfallMm)) {
    missingFields.push('Expected Seasonal Rainfall');
  }
  if (!input.irrigationMethod?.trim()) {
    missingFields.push('Irrigation Method');
    criticalMissingFields.push('Irrigation Method');
  }

  const irrigationTier = classifyIrrigationTier(input.irrigationMethod);
  const currentCropTokens = normalizeCropTokens(input.currentCrops);

  const evaluated: CropSuitabilityResult[] = dataset.map((crop) => {
    const breakdown: FactorEvaluationDetail[] = [];
    const reasons: string[] = [];
    const unsuitableConditions: string[] = [];
    const precautions: string[] = [];

    let totalPossible = 0;
    let totalEarned = 0;

    let soilPossible = 0;
    let soilEarned = 0;
    let weatherPossible = 0;
    let weatherEarned = 0;
    let severeMismatchCount = 0;

    // 1. Soil pH
    if (isValidNumber(input.soilPh)) {
      const w = FACTOR_WEIGHTS.soilPh;
      const res = scoreNumericRange(input.soilPh, crop.soilPh);
      const earned = w * res.ratio;
      totalPossible += w;
      totalEarned += earned;
      soilPossible += w;
      soilEarned += earned;
      if (res.severe) severeMismatchCount += 1;

      const note =
        res.status === 'match'
          ? `Soil pH ${input.soilPh.toFixed(1)} is inside the ideal ${crop.soilPh.idealMin}–${crop.soilPh.idealMax} range.`
          : res.direction === 'low'
            ? `Soil pH ${input.soilPh.toFixed(1)} is more acidic than the ideal ${crop.soilPh.idealMin}–${crop.soilPh.idealMax} range.`
            : `Soil pH ${input.soilPh.toFixed(1)} is more alkaline than the ideal ${crop.soilPh.idealMin}–${crop.soilPh.idealMax} range.`;

      breakdown.push({
        key: 'soilPh',
        label: 'Soil pH',
        inputDisplay: input.soilPh.toFixed(1),
        referenceDisplay: `${crop.soilPh.idealMin} – ${crop.soilPh.idealMax}`,
        status: res.status,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });

      if (res.status === 'match') {
        reasons.push(`Soil pH (${input.soilPh.toFixed(1)}) fits ${crop.name}'s preferred ${crop.soilPh.idealMin}–${crop.soilPh.idealMax} range.`);
      } else if (res.status === 'mismatch') {
        unsuitableConditions.push(note);
        precautions.push(
          res.direction === 'low'
            ? `Acidic soil (pH ${input.soilPh.toFixed(1)}) may limit nutrient uptake; verify lime amendment needs with a local soil specialist.`
            : `Alkaline soil (pH ${input.soilPh.toFixed(1)}) can tie up micronutrients like iron and zinc; organic matter helps buffer pH.`
        );
      }
    } else {
      breakdown.push({
        key: 'soilPh',
        label: 'Soil pH',
        inputDisplay: 'Not provided',
        referenceDisplay: `${crop.soilPh.idealMin} – ${crop.soilPh.idealMax}`,
        status: 'missing',
        weight: FACTOR_WEIGHTS.soilPh,
        earned: 0,
        note: 'Excluded from score because Soil pH is unavailable.',
      });
    }

    // 2. Soil Nitrogen (N)
    if (isValidNumber(input.nitrogen)) {
      const w = FACTOR_WEIGHTS.nitrogen;
      const res = scoreNumericRange(input.nitrogen, crop.nitrogenKgHa);
      const earned = w * res.ratio;
      totalPossible += w;
      totalEarned += earned;
      soilPossible += w;
      soilEarned += earned;

      const note =
        res.status === 'match'
          ? `Available Nitrogen (${input.nitrogen} kg/ha) supports ${crop.name}'s ${crop.nutrientDemand.nitrogen.toLowerCase()} nitrogen demand.`
          : res.direction === 'low'
            ? `Soil Nitrogen (${input.nitrogen} kg/ha) is below target (${crop.nitrogenKgHa.idealMin}–${crop.nitrogenKgHa.idealMax} kg/ha).`
            : `Soil Nitrogen (${input.nitrogen} kg/ha) is above target; reduce basal nitrogen to prevent excessive leafy growth.`;

      breakdown.push({
        key: 'nitrogen',
        label: 'Nitrogen (N)',
        inputDisplay: `${input.nitrogen} kg/ha`,
        referenceDisplay: `${crop.nitrogenKgHa.idealMin} – ${crop.nitrogenKgHa.idealMax} kg/ha`,
        status: res.status,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });

      if (res.status === 'match' && crop.isLegume && input.nitrogen < 280) {
        reasons.push(`As a legume, ${crop.name} performs well even with moderate/lower soil Nitrogen (${input.nitrogen} kg/ha).`);
      } else if (res.status === 'mismatch') {
        unsuitableConditions.push(note);
      }
    } else {
      breakdown.push({
        key: 'nitrogen',
        label: 'Nitrogen (N)',
        inputDisplay: 'Not provided',
        referenceDisplay: `${crop.nitrogenKgHa.idealMin} – ${crop.nitrogenKgHa.idealMax} kg/ha`,
        status: 'missing',
        weight: FACTOR_WEIGHTS.nitrogen,
        earned: 0,
        note: 'Excluded from score because soil Nitrogen is unavailable.',
      });
    }

    // 3. Soil Phosphorus (P)
    if (isValidNumber(input.phosphorus)) {
      const w = FACTOR_WEIGHTS.phosphorus;
      const res = scoreNumericRange(input.phosphorus, crop.phosphorusKgHa);
      const earned = w * res.ratio;
      totalPossible += w;
      totalEarned += earned;
      soilPossible += w;
      soilEarned += earned;

      const note =
        res.status === 'match'
          ? `Phosphorus (${input.phosphorus} kg/ha) supports strong root and flowering development.`
          : res.direction === 'low'
            ? `Phosphorus (${input.phosphorus} kg/ha) is below the ${crop.phosphorusKgHa.idealMin}–${crop.phosphorusKgHa.idealMax} kg/ha reference.`
            : `Phosphorus (${input.phosphorus} kg/ha) is high; monitor for micronutrient (Zinc) lockup.`;

      breakdown.push({
        key: 'phosphorus',
        label: 'Phosphorus (P)',
        inputDisplay: `${input.phosphorus} kg/ha`,
        referenceDisplay: `${crop.phosphorusKgHa.idealMin} – ${crop.phosphorusKgHa.idealMax} kg/ha`,
        status: res.status,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });

      if (res.status === 'mismatch' && res.direction === 'low') {
        unsuitableConditions.push(note);
      }
    } else {
      breakdown.push({
        key: 'phosphorus',
        label: 'Phosphorus (P)',
        inputDisplay: 'Not provided',
        referenceDisplay: `${crop.phosphorusKgHa.idealMin} – ${crop.phosphorusKgHa.idealMax} kg/ha`,
        status: 'missing',
        weight: FACTOR_WEIGHTS.phosphorus,
        earned: 0,
        note: 'Excluded from score because soil Phosphorus is unavailable.',
      });
    }

    // 4. Soil Potassium (K)
    if (isValidNumber(input.potassium)) {
      const w = FACTOR_WEIGHTS.potassium;
      const res = scoreNumericRange(input.potassium, crop.potassiumKgHa);
      const earned = w * res.ratio;
      totalPossible += w;
      totalEarned += earned;
      soilPossible += w;
      soilEarned += earned;

      const note =
        res.status === 'match'
          ? `Potassium (${input.potassium} kg/ha) aligns well with ${crop.name}'s stress-tolerance and quality needs.`
          : res.direction === 'low'
            ? `Potassium (${input.potassium} kg/ha) is lower than the ${crop.potassiumKgHa.idealMin}–${crop.potassiumKgHa.idealMax} kg/ha reference.`
            : `Potassium (${input.potassium} kg/ha) is abundant; additional potash may be unnecessary.`;

      breakdown.push({
        key: 'potassium',
        label: 'Potassium (K)',
        inputDisplay: `${input.potassium} kg/ha`,
        referenceDisplay: `${crop.potassiumKgHa.idealMin} – ${crop.potassiumKgHa.idealMax} kg/ha`,
        status: res.status,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });

      if (res.status === 'mismatch' && res.direction === 'low') {
        unsuitableConditions.push(note);
      }
    } else {
      breakdown.push({
        key: 'potassium',
        label: 'Potassium (K)',
        inputDisplay: 'Not provided',
        referenceDisplay: `${crop.potassiumKgHa.idealMin} – ${crop.potassiumKgHa.idealMax} kg/ha`,
        status: 'missing',
        weight: FACTOR_WEIGHTS.potassium,
        earned: 0,
        note: 'Excluded from score because soil Potassium is unavailable.',
      });
    }

    // Combined balanced NPK reason if all 3 measured and mostly aligned
    if (
      isValidNumber(input.nitrogen) &&
      isValidNumber(input.phosphorus) &&
      isValidNumber(input.potassium)
    ) {
      const npkStatuses = breakdown
        .filter((b) => b.key === 'nitrogen' || b.key === 'phosphorus' || b.key === 'potassium')
        .map((b) => b.status);
      const matchCount = npkStatuses.filter((s) => s === 'match').length;
      if (matchCount >= 2) {
        reasons.push(
          `Measured soil NPK (${input.nitrogen}-${input.phosphorus}-${input.potassium} kg/ha) aligns well with ${crop.name}'s nutrient profile.`
        );
      }
    }

    // 5. Soil Type Compatibility
    if (input.soilType && input.soilType.trim()) {
      const w = FACTOR_WEIGHTS.soilType;
      const st = input.soilType.trim();
      const isIdeal = crop.idealSoilTypes.some((s) => s.toLowerCase() === st.toLowerCase());
      const isTolerable = crop.tolerableSoilTypes.some((s) => s.toLowerCase() === st.toLowerCase());

      let ratio = 0.28;
      let status: FactorMatchStatus = 'mismatch';
      let note = `${st} is generally less suited for ${crop.name}; preferred soils are ${crop.idealSoilTypes.join(', ')}.`;

      if (isIdeal) {
        ratio = 1.0;
        status = 'match';
        note = `${st} is an ideal soil texture for ${crop.name}.`;
        reasons.push(`${st} matches ${crop.name}'s preferred soil structure.`);
      } else if (isTolerable) {
        ratio = 0.68;
        status = 'partial';
        note = `${st} is workable for ${crop.name} with good organic matter and drainage management.`;
      } else {
        unsuitableConditions.push(note);
      }

      const earned = w * ratio;
      totalPossible += w;
      totalEarned += earned;
      soilPossible += w;
      soilEarned += earned;

      breakdown.push({
        key: 'soilType',
        label: 'Soil Type',
        inputDisplay: st,
        referenceDisplay: crop.idealSoilTypes.join(', '),
        status,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });
    } else {
      breakdown.push({
        key: 'soilType',
        label: 'Soil Type',
        inputDisplay: 'Not provided',
        referenceDisplay: crop.idealSoilTypes.join(', '),
        status: 'missing',
        weight: FACTOR_WEIGHTS.soilType,
        earned: 0,
        note: 'Excluded from score because Soil Type is unavailable.',
      });
    }

    // 6. Temperature Suitability
    if (isValidNumber(input.temperature)) {
      const w = FACTOR_WEIGHTS.temperature;
      const res = scoreNumericRange(input.temperature, crop.temperatureC);
      const earned = w * res.ratio;
      totalPossible += w;
      totalEarned += earned;
      weatherPossible += w;
      weatherEarned += earned;
      if (res.severe) severeMismatchCount += 1;

      const note =
        res.status === 'match'
          ? `Current temperature (${input.temperature}°C) is within the ideal ${crop.temperatureC.idealMin}–${crop.temperatureC.idealMax}°C band.`
          : res.direction === 'low'
            ? `Temperature (${input.temperature}°C) is cooler than the preferred ${crop.temperatureC.idealMin}–${crop.temperatureC.idealMax}°C range.`
            : `Temperature (${input.temperature}°C) is warmer than the preferred ${crop.temperatureC.idealMin}–${crop.temperatureC.idealMax}°C range.`;

      breakdown.push({
        key: 'temperature',
        label: 'Temperature',
        inputDisplay: `${input.temperature}°C`,
        referenceDisplay: `${crop.temperatureC.idealMin} – ${crop.temperatureC.idealMax}°C`,
        status: res.status,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });

      if (res.status === 'match') {
        reasons.push(`Current temperature (${input.temperature}°C) sits inside ${crop.name}'s optimal ${crop.temperatureC.idealMin}–${crop.temperatureC.idealMax}°C range.`);
      } else if (res.status === 'mismatch') {
        unsuitableConditions.push(note);
      }
    } else {
      breakdown.push({
        key: 'temperature',
        label: 'Temperature',
        inputDisplay: 'Not provided',
        referenceDisplay: `${crop.temperatureC.idealMin} – ${crop.temperatureC.idealMax}°C`,
        status: 'missing',
        weight: FACTOR_WEIGHTS.temperature,
        earned: 0,
        note: 'Excluded from score because temperature data is unavailable.',
      });
    }

    // 7. Humidity Suitability
    if (isValidNumber(input.humidity)) {
      const w = FACTOR_WEIGHTS.humidity;
      const res = scoreNumericRange(input.humidity, crop.humidityPct);
      const earned = w * res.ratio;
      totalPossible += w;
      totalEarned += earned;
      weatherPossible += w;
      weatherEarned += earned;

      const note =
        res.status === 'match'
          ? `Humidity (${input.humidity}%) suits ${crop.name} without excessive disease pressure.`
          : res.direction === 'high'
            ? `High humidity (${input.humidity}%) increases fungal/blight disease risk for ${crop.name}.`
            : `Low humidity (${input.humidity}%) may raise evapotranspiration and irrigation need.`;

      breakdown.push({
        key: 'humidity',
        label: 'Humidity',
        inputDisplay: `${input.humidity}%`,
        referenceDisplay: `${crop.humidityPct.idealMin} – ${crop.humidityPct.idealMax}%`,
        status: res.status,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });

      if (res.status === 'mismatch' && res.direction === 'high') {
        precautions.push(note);
      }
    } else {
      breakdown.push({
        key: 'humidity',
        label: 'Humidity',
        inputDisplay: 'Not provided',
        referenceDisplay: `${crop.humidityPct.idealMin} – ${crop.humidityPct.idealMax}%`,
        status: 'missing',
        weight: FACTOR_WEIGHTS.humidity,
        earned: 0,
        note: 'Excluded from score because humidity data is unavailable.',
      });
    }

    // 8. Seasonal Rainfall Requirement
    if (isValidNumber(input.rainfallMm)) {
      const w = FACTOR_WEIGHTS.rainfallMm;
      const res = scoreNumericRange(input.rainfallMm, crop.rainfallMm);
      // If rainfall is low but assured irrigation is available, partially buffer low-rain penalty
      let effectiveRatio = res.ratio;
      let note =
        res.status === 'match'
          ? `Expected rainfall (${input.rainfallMm} mm) matches ${crop.name}'s ${crop.rainfallMm.idealMin}–${crop.rainfallMm.idealMax} mm range.`
          : res.direction === 'low'
            ? `Expected rainfall (${input.rainfallMm} mm) is below ${crop.name}'s ${crop.rainfallMm.idealMin}–${crop.rainfallMm.idealMax} mm reference.`
            : `Expected rainfall (${input.rainfallMm} mm) exceeds ${crop.name}'s preferred ${crop.rainfallMm.idealMin}–${crop.rainfallMm.idealMax} mm band; drainage is critical.`;

      if (res.direction === 'low' && irrigationTier === 'assured' && effectiveRatio < 0.78) {
        effectiveRatio = Math.min(0.84, effectiveRatio + 0.32);
        note += ` Assured irrigation (${input.irrigationMethod}) can bridge the rainfall gap.`;
      }

      const earned = w * effectiveRatio;
      totalPossible += w;
      totalEarned += earned;
      weatherPossible += w;
      weatherEarned += earned;

      const finalStatus: FactorMatchStatus =
        effectiveRatio >= 0.85 ? 'match' : effectiveRatio >= 0.48 ? 'partial' : 'mismatch';

      if (res.severe && irrigationTier !== 'assured') {
        severeMismatchCount += 1;
      }

      breakdown.push({
        key: 'rainfallMm',
        label: 'Seasonal Rainfall',
        inputDisplay: `${input.rainfallMm} mm`,
        referenceDisplay: `${crop.rainfallMm.idealMin} – ${crop.rainfallMm.idealMax} mm`,
        status: finalStatus,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });

      if (finalStatus === 'match') {
        reasons.push(`Seasonal moisture (${input.rainfallMm} mm) fits ${crop.name}'s water requirement.`);
      } else if (finalStatus === 'mismatch') {
        unsuitableConditions.push(note);
      }
    } else {
      breakdown.push({
        key: 'rainfallMm',
        label: 'Seasonal Rainfall',
        inputDisplay: 'Not provided',
        referenceDisplay: `${crop.rainfallMm.idealMin} – ${crop.rainfallMm.idealMax} mm`,
        status: 'missing',
        weight: FACTOR_WEIGHTS.rainfallMm,
        earned: 0,
        note: 'Excluded from score because expected seasonal rainfall was not entered.',
      });
    }

    // Live 7-day forecast rain advisory (non-penalizing practical precaution)
    if (isValidNumber(input.forecastRain7dMm) && input.forecastRain7dMm >= 45) {
      if (crop.id === 'onion' || crop.id === 'pigeon_pea' || crop.id === 'chickpea' || crop.id === 'pearl_millet') {
        precautions.push(
          `Forecast shows ${Math.round(input.forecastRain7dMm)} mm rainfall over the next 7 days — ensure surface drainage channels before sowing or transplanting ${crop.name}.`
        );
      }
    }

    // 9. Irrigation Availability
    if (irrigationTier && input.irrigationMethod) {
      const w = FACTOR_WEIGHTS.irrigation;
      const ratio = crop.irrigationScores[irrigationTier];
      const earned = w * ratio;
      totalPossible += w;
      totalEarned += earned;

      const status: FactorMatchStatus =
        ratio >= 0.85 ? 'match' : ratio >= 0.5 ? 'partial' : 'mismatch';

      if (ratio <= 0.25) severeMismatchCount += 1;

      const note =
        status === 'match'
          ? `${input.irrigationMethod} reliably supports ${crop.name}'s ${crop.waterRequirement.toLowerCase()} water demand.`
          : status === 'partial'
            ? `${input.irrigationMethod} can support ${crop.name}, though careful moisture scheduling is needed.`
            : `${input.irrigationMethod} is insufficient for ${crop.name}'s ${crop.waterRequirement.toLowerCase()} irrigation requirement.`;

      breakdown.push({
        key: 'irrigation',
        label: 'Irrigation Availability',
        inputDisplay: input.irrigationMethod,
        referenceDisplay: `${crop.waterRequirement} water requirement`,
        status,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });

      if (status === 'match') {
        reasons.push(`${input.irrigationMethod} matches ${crop.name}'s ${crop.waterRequirement.toLowerCase()} water requirement.`);
      } else if (status === 'mismatch') {
        unsuitableConditions.push(note);
        precautions.push(`Avoid planting ${crop.name} without dependable irrigation throughout dry intervals.`);
      }
    } else {
      breakdown.push({
        key: 'irrigation',
        label: 'Irrigation Availability',
        inputDisplay: 'Not provided',
        referenceDisplay: `${crop.waterRequirement} water requirement`,
        status: 'missing',
        weight: FACTOR_WEIGHTS.irrigation,
        earned: 0,
        note: 'Excluded from score because Irrigation Method is unavailable.',
      });
    }

    // 10. Growing Season Compatibility
    {
      const w = FACTOR_WEIGHTS.season;
      const isPreferred = crop.preferredSeasons.includes(input.season);
      const isTolerable = crop.tolerableSeasons.includes(input.season);
      const ratio = isPreferred ? 1.0 : isTolerable ? 0.65 : 0.18;
      const earned = w * ratio;
      totalPossible += w;
      totalEarned += earned;

      const status: FactorMatchStatus = isPreferred ? 'match' : isTolerable ? 'partial' : 'mismatch';
      const note = isPreferred
        ? `${input.season} is a primary recommended sowing season for ${crop.name}.`
        : isTolerable
          ? `${crop.name} can be grown in ${input.season} with variety selection and water management.`
          : `${input.season} is outside ${crop.name}'s primary sowing season (${crop.sowingSeasonLabel}).`;

      breakdown.push({
        key: 'season',
        label: 'Growing Season',
        inputDisplay: input.season,
        referenceDisplay: crop.sowingSeasonLabel,
        status,
        weight: w,
        earned: Math.round(earned * 10) / 10,
        note,
      });

      if (isPreferred) {
        reasons.push(`Well aligned with the ${input.season} growing season (${crop.sowingSeasonLabel}).`);
      } else if (status === 'mismatch') {
        unsuitableConditions.push(note);
      }
    }

    // Contextual Rotation & Location Advisories (Informational — keeps scoring clean & transparent)
    if (input.state?.toLowerCase() === 'maharashtra') {
      reasons.push(`Established Maharashtra crop — ${crop.regionalRelevance}`);
    }

    if (currentCropTokens.length > 0) {
      const matchesCurrent = currentCropTokens.some(
        (tok) =>
          crop.name.toLowerCase().includes(tok) ||
          crop.localName.toLowerCase().includes(tok) ||
          tok.includes(crop.id.replace('_', ' '))
      );
      if (matchesCurrent) {
        precautions.push(
          `Listed in your current crops (${input.currentCrops}) — consider rotating with a legume or alternate crop family to reduce pest and soil-disease carryover.`
        );
      } else if (crop.isLegume) {
        reasons.push(`Strong rotation option alongside your existing crops (${input.currentCrops}) to replenish soil nitrogen naturally.`);
      }
    }

    if (
      isValidNumber(input.landAreaAcres) &&
      crop.minAreaAdvisoryAcres &&
      input.landAreaAcres < crop.minAreaAdvisoryAcres
    ) {
      precautions.push(
        `Your recorded plot (${input.landAreaAcres} acres) is relatively compact for an annual crop like ${crop.name}; evaluate harvest transport and irrigation economics.`
      );
    }

    // Append curated agronomic precautions (avoid duplicates)
    for (const p of crop.generalPrecautions) {
      if (!precautions.includes(p)) {
        precautions.push(p);
      }
    }

    const rawScore = totalPossible > 0 ? Math.round((totalEarned / totalPossible) * 100) : 0;
    // Apply Liebig's Law limiting-factor cap: a crop with a severe mismatch (e.g. rainfed Sugarcane
    // or severe pH/temperature stress) cannot be rated Good or Excellent even if other factors match.
    const cappedScore =
      severeMismatchCount >= 2
        ? Math.min(rawScore, 36)
        : severeMismatchCount === 1
          ? Math.min(rawScore, 58)
          : rawScore;
    const suitabilityScore = Math.max(0, Math.min(100, cappedScore));

    const soilCompatibility = toCompatibilityLevel(soilEarned, soilPossible);
    const weatherCompatibility = toCompatibilityLevel(weatherEarned, weatherPossible);

    const soilCompatibilityNote =
      soilCompatibility === 'Incomplete'
        ? 'Add soil type or soil test values to evaluate soil match.'
        : soilCompatibility === 'High'
          ? 'Soil texture, pH, and measured nutrients align closely.'
          : soilCompatibility === 'Moderate'
            ? 'Workable soil profile; minor pH or nutrient balancing advised.'
            : 'Key soil properties fall outside preferred range.';

    const weatherCompatibilityNote =
      weatherCompatibility === 'Incomplete'
        ? 'Load live weather or enter local temperature to evaluate climate match.'
        : weatherCompatibility === 'High'
          ? 'Current temperature and moisture conditions fit well.'
          : weatherCompatibility === 'Moderate'
            ? 'Moderately suitable; monitor temperature or rainfall shifts.'
            : 'Weather conditions are outside optimal comfort range.';

    // Ensure at least one clear reason if high/moderate even with sparse inputs
    if (reasons.length === 0) {
      reasons.push(`Evaluated across available inputs (${crop.sowingSeasonLabel}; ${crop.waterRequirement.toLowerCase()} water need).`);
    }

    return {
      crop,
      suitabilityScore,
      suitabilityLabel: getSuitabilityLabel(suitabilityScore),
      soilCompatibility,
      soilCompatibilityNote,
      weatherCompatibility,
      weatherCompatibilityNote,
      reasons: reasons.slice(0, 4),
      unsuitableConditions,
      precautions: precautions.slice(0, 4),
      factorBreakdown: breakdown,
      severeMismatchCount,
    };
  });

  // Deterministic ranking: highest score first, then fewer severe mismatches, then alphabetical
  evaluated.sort((a, b) => {
    if (b.suitabilityScore !== a.suitabilityScore) {
      return b.suitabilityScore - a.suitabilityScore;
    }
    if (a.severeMismatchCount !== b.severeMismatchCount) {
      return a.severeMismatchCount - b.severeMismatchCount;
    }
    return a.crop.name.localeCompare(b.crop.name);
  });

  // Compute input completeness based on weighted availability across our 100-point rubric
  const availableWeight =
    (isValidNumber(input.soilPh) ? FACTOR_WEIGHTS.soilPh : 0) +
    (isValidNumber(input.nitrogen) ? FACTOR_WEIGHTS.nitrogen : 0) +
    (isValidNumber(input.phosphorus) ? FACTOR_WEIGHTS.phosphorus : 0) +
    (isValidNumber(input.potassium) ? FACTOR_WEIGHTS.potassium : 0) +
    (input.soilType?.trim() ? FACTOR_WEIGHTS.soilType : 0) +
    (isValidNumber(input.temperature) ? FACTOR_WEIGHTS.temperature : 0) +
    (isValidNumber(input.humidity) ? FACTOR_WEIGHTS.humidity : 0) +
    (isValidNumber(input.rainfallMm) ? FACTOR_WEIGHTS.rainfallMm : 0) +
    (input.irrigationMethod?.trim() ? FACTOR_WEIGHTS.irrigation : 0) +
    FACTOR_WEIGHTS.season;

  const dataCompletenessPct = Math.round((availableWeight / TOTAL_MAX_WEIGHT) * 100);
  const isDataIncomplete = criticalMissingFields.length > 0 || dataCompletenessPct < 65;

  // Detect extreme biological conditions where no crop is genuinely suitable
  const viableCrops = evaluated.filter(
    (item) => item.suitabilityScore >= 40 && item.severeMismatchCount < 2
  );

  const noSuitableCrops = viableCrops.length === 0;
  let noSuitableReason: string | null = null;
  if (noSuitableCrops) {
    if (isValidNumber(input.soilPh) && (input.soilPh < 4.5 || input.soilPh > 9.3)) {
      noSuitableReason = `Measured soil pH (${input.soilPh.toFixed(1)}) is outside the safe growing range for standard Maharashtra field crops. Soil reclamation and verification with a soil laboratory are advised before sowing.`;
    } else if (isValidNumber(input.temperature) && (input.temperature < 5 || input.temperature > 46)) {
      noSuitableReason = `Current temperature (${input.temperature}°C) falls outside the safe range for the evaluated field crops. Verify local weather values or check another growing season.`;
    } else {
      noSuitableReason =
        'None of the crops in the current dataset scored high enough under the combined soil, irrigation, season, and climate constraints. Review your soil/weather values or test an alternate sowing season.';
    }
  }

  return {
    recommendations: noSuitableCrops ? [] : viableCrops.slice(0, 5),
    allEvaluated: evaluated,
    noSuitableCrops,
    noSuitableReason,
    dataCompletenessPct,
    isDataIncomplete,
    missingFields,
    criticalMissingFields,
    evaluatedAt: new Date().toISOString(),
    inputSnapshot: { ...input },
  };
}

/* ============================================================================
   Supabase Persistence for `crop_recommendations` (with RLS & safe fallback)
   ============================================================================ */

function isMissingTableError(message?: string, code?: string): boolean {
  const lower = (message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    lower.includes('could not find the table') ||
    lower.includes('does not exist')
  );
}

function getLocalStorageKey(userId: string): string {
  return `krishimitra_crop_recommendations_${userId}`;
}

function readLocalSaved(userId: string): SavedCropRecommendationRecord[] {
  try {
    const raw = localStorage.getItem(getLocalStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSaved(userId: string, records: SavedCropRecommendationRecord[]): void {
  try {
    localStorage.setItem(getLocalStorageKey(userId), JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeRecord(row: any): SavedCropRecommendationRecord {
  const reasons = Array.isArray(row.recommendation_reasons)
    ? row.recommendation_reasons.map(String)
    : [];
  const snapshot =
    row.input_snapshot && typeof row.input_snapshot === 'object' ? row.input_snapshot : {};

  return {
    id: String(row.id),
    user_id: String(row.user_id),
    crop_name: String(row.crop_name),
    suitability_score: Number(row.suitability_score) || 0,
    recommendation_reasons: reasons,
    input_snapshot: snapshot,
    created_at: row.created_at || new Date().toISOString(),
  };
}

export async function fetchSavedCropRecommendations(userId: string): Promise<{
  data: SavedCropRecommendationRecord[];
  error: string | null;
  isLocalFallback: boolean;
}> {
  if (!userId) {
    return { data: [], error: null, isLocalFallback: false };
  }

  if (!isSupabaseConfigured()) {
    return { data: readLocalSaved(userId), error: null, isLocalFallback: true };
  }

  try {
    const { data, error } = await supabase
      .from('crop_recommendations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      if (isMissingTableError(error.message, error.code)) {
        return { data: readLocalSaved(userId), error: null, isLocalFallback: true };
      }
      return {
        data: readLocalSaved(userId),
        error: error.message || 'Unable to load saved crop recommendations.',
        isLocalFallback: false,
      };
    }

    const normalized = (data || []).map(normalizeRecord);
    writeLocalSaved(userId, normalized);
    return { data: normalized, error: null, isLocalFallback: false };
  } catch (err: any) {
    return {
      data: readLocalSaved(userId),
      error: err?.message || 'Unexpected error while fetching saved recommendations.',
      isLocalFallback: false,
    };
  }
}

export async function saveCropRecommendation(
  userId: string,
  result: CropSuitabilityResult,
  runMeta: {
    inputSnapshot: CropRecommendationInput;
    dataCompletenessPct: number;
    isDataIncomplete: boolean;
  }
): Promise<{
  data: SavedCropRecommendationRecord | null;
  error: string | null;
  isLocalFallback: boolean;
}> {
  if (!userId) {
    return { data: null, error: 'You must be signed in to save a recommendation.', isLocalFallback: false };
  }

  const snapshotPayload = {
    ...runMeta.inputSnapshot,
    suitabilityLabel: result.suitabilityLabel,
    cropId: result.crop.id,
    precautions: result.precautions,
    unsuitableConditions: result.unsuitableConditions,
    dataCompletenessPct: runMeta.dataCompletenessPct,
    isDataIncomplete: runMeta.isDataIncomplete,
  };

  const insertPayload = {
    user_id: userId,
    crop_name: result.crop.name,
    suitability_score: result.suitabilityScore,
    recommendation_reasons: result.reasons,
    input_snapshot: snapshotPayload,
  };

  const buildLocalRecord = (): SavedCropRecommendationRecord => ({
    ...insertPayload,
    id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `crop-rec-${Date.now()}`,
    created_at: new Date().toISOString(),
  });

  if (!isSupabaseConfigured()) {
    const localRec = buildLocalRecord();
    const updated = [localRec, ...readLocalSaved(userId)];
    writeLocalSaved(userId, updated);
    return { data: localRec, error: null, isLocalFallback: true };
  }

  try {
    const { data, error } = await supabase
      .from('crop_recommendations')
      .insert(insertPayload)
      .select('*')
      .single();

    if (error) {
      if (isMissingTableError(error.message, error.code)) {
        const localRec = buildLocalRecord();
        const updated = [localRec, ...readLocalSaved(userId)];
        writeLocalSaved(userId, updated);
        return { data: localRec, error: null, isLocalFallback: true };
      }
      return {
        data: null,
        error: error.message || 'Unable to save crop recommendation to Supabase.',
        isLocalFallback: false,
      };
    }

    const saved = normalizeRecord(data);
    const updated = [saved, ...readLocalSaved(userId).filter((r) => r.id !== saved.id)];
    writeLocalSaved(userId, updated);
    return { data: saved, error: null, isLocalFallback: false };
  } catch (err: any) {
    return {
      data: null,
      error: err?.message || 'Unexpected error while saving recommendation.',
      isLocalFallback: false,
    };
  }
}

export async function deleteSavedCropRecommendation(
  userId: string,
  id: string,
  useLocalFallback: boolean
): Promise<{ error: string | null }> {
  if (!userId) return { error: 'User is not authenticated.' };

  if (!isSupabaseConfigured() || useLocalFallback) {
    const updated = readLocalSaved(userId).filter((r) => r.id !== id);
    writeLocalSaved(userId, updated);
    return { error: null };
  }

  try {
    const { error } = await supabase
      .from('crop_recommendations')
      .delete()
      .eq('id', id)
      .eq('user_id', userId);

    if (error) {
      return { error: error.message || 'Failed to delete saved recommendation.' };
    }

    const updated = readLocalSaved(userId).filter((r) => r.id !== id);
    writeLocalSaved(userId, updated);
    return { error: null };
  } catch (err: any) {
    return { error: err?.message || 'Unexpected error while deleting recommendation.' };
  }
}
