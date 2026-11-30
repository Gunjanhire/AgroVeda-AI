import {
  ParameterEvaluation,
  SoilHealthAnalysis,
  SoilRecommendation,
  SoilTestInput,
} from '../types/soil';

function clampPercent(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val * 10) / 10));
}

function toNormalized(value: number, min: number, max: number): number {
  return clampPercent(((value - min) / (max - min)) * 100);
}

/**
 * Evaluates a soil laboratory test record against standard agronomic reference ranges
 * (ICAR Soil Health Card benchmarks). Never substitutes dummy or estimated values for missing fields.
 */
export function analyzeSoilTest(input: SoilTestInput): SoilHealthAnalysis {
  const evaluations: ParameterEvaluation[] = [];
  const recommendations: SoilRecommendation[] = [];
  const deficiencies: string[] = [];
  const excesses: string[] = [];

  let pointsEarned = 0;
  let pointsPossible = 0;

  // 1. Nitrogen (N) — kg/ha (Low <280, Medium 280-560, High >560)
  {
    const minScale = 0;
    const maxScale = 700;
    const val = input.nitrogen;
    if (val === null || Number.isNaN(val)) {
      evaluations.push({
        key: 'nitrogen',
        label: 'Nitrogen (N)',
        shortLabel: 'N',
        value: null,
        unit: 'kg/ha',
        measured: false,
        status: 'missing',
        classification: 'Not Measured',
        optimalRangeLabel: '280 – 560 kg/ha',
        explanation: 'Nitrogen was not included in this soil test report.',
        normalizedPosition: null,
        optimalBandStart: toNormalized(280, minScale, maxScale),
        optimalBandEnd: toNormalized(560, minScale, maxScale),
        minScale,
        maxScale,
      });
    } else {
      pointsPossible += 20;
      let status: ParameterEvaluation['status'] = 'optimal';
      let classification = 'Adequate / Optimal';
      let explanation = 'Available nitrogen is within the balanced agronomic range for healthy vegetative growth.';

      if (val < 280) {
        status = 'deficient';
        classification = 'Low (Deficient)';
        explanation = `Measured Nitrogen (${val} kg/ha) is below the 280 kg/ha threshold, which may limit leafy growth and yield potential.`;
        deficiencies.push('Nitrogen (N)');
        pointsEarned += val >= 200 ? 11 : 6;
        recommendations.push({
          id: 'rec-n-low',
          parameterKey: 'nitrogen',
          priority: 'attention',
          title: 'Address Low Soil Nitrogen',
          parameterSummary: `Nitrogen measured at ${val} kg/ha (Reference: 280–560 kg/ha).`,
          guidance:
            'Consider incorporating well-decomposed compost, legume green manuring, or split nitrogen applications aligned to crop growth stages. Consult a local agronomist to match exact nutrient amounts to your crop and yield goal.',
        });
      } else if (val > 560) {
        status = 'excess';
        classification = 'High (Excess)';
        explanation = `Measured Nitrogen (${val} kg/ha) exceeds 560 kg/ha. Excessive nitrogen can cause rank vegetative growth, lodging, and nutrient runoff.`;
        excesses.push('Nitrogen (N)');
        pointsEarned += 13;
        recommendations.push({
          id: 'rec-n-high',
          parameterKey: 'nitrogen',
          priority: 'moderate',
          title: 'Avoid Excess Nitrogen Application',
          parameterSummary: `Nitrogen measured high at ${val} kg/ha (Reference: 280–560 kg/ha).`,
          guidance:
            'Reduce or defer heavy nitrogen fertilization during early stages to avoid crop lodging, pest susceptibility, and groundwater leaching. Verify crop-specific needs with an agricultural advisor.',
        });
      } else {
        pointsEarned += 20;
      }

      evaluations.push({
        key: 'nitrogen',
        label: 'Nitrogen (N)',
        shortLabel: 'N',
        value: val,
        unit: 'kg/ha',
        measured: true,
        status,
        classification,
        optimalRangeLabel: '280 – 560 kg/ha',
        explanation,
        normalizedPosition: toNormalized(val, minScale, maxScale),
        optimalBandStart: toNormalized(280, minScale, maxScale),
        optimalBandEnd: toNormalized(560, minScale, maxScale),
        minScale,
        maxScale,
      });
    }
  }

  // 2. Phosphorus (P) — kg/ha (Low <10, Medium/Optimal 10-25, High >25)
  {
    const minScale = 0;
    const maxScale = 45;
    const val = input.phosphorus;
    if (val === null || Number.isNaN(val)) {
      evaluations.push({
        key: 'phosphorus',
        label: 'Phosphorus (P)',
        shortLabel: 'P',
        value: null,
        unit: 'kg/ha',
        measured: false,
        status: 'missing',
        classification: 'Not Measured',
        optimalRangeLabel: '10 – 25 kg/ha',
        explanation: 'Phosphorus was not included in this soil test report.',
        normalizedPosition: null,
        optimalBandStart: toNormalized(10, minScale, maxScale),
        optimalBandEnd: toNormalized(25, minScale, maxScale),
        minScale,
        maxScale,
      });
    } else {
      pointsPossible += 15;
      let status: ParameterEvaluation['status'] = 'optimal';
      let classification = 'Optimal';
      let explanation = 'Available phosphorus supports strong early root establishment and flowering.';

      if (val < 10) {
        status = 'deficient';
        classification = 'Low (Deficient)';
        explanation = `Measured Phosphorus (${val} kg/ha) is below 10 kg/ha, which can restrict root growth and early vigor.`;
        deficiencies.push('Phosphorus (P)');
        pointsEarned += 6;
        recommendations.push({
          id: 'rec-p-low',
          parameterKey: 'phosphorus',
          priority: 'attention',
          title: 'Support Root Development (Low Phosphorus)',
          parameterSummary: `Phosphorus measured at ${val} kg/ha (Reference: 10–25 kg/ha).`,
          guidance:
            'Incorporate phosphorus-enriched organic manure or phosphate-solubilizing biofertilizers (PSB), especially before sowing. Confirm appropriate basal phosphorus choice based on your soil pH and upcoming crop.',
        });
      } else if (val > 25) {
        status = 'excess';
        classification = 'High (Excess)';
        explanation = `Measured Phosphorus (${val} kg/ha) is above 25 kg/ha. High phosphorus buildup can lock up micronutrients such as Zinc.`;
        excesses.push('Phosphorus (P)');
        pointsEarned += 10;
        recommendations.push({
          id: 'rec-p-high',
          parameterKey: 'phosphorus',
          priority: 'moderate',
          title: 'Prevent Phosphorus Buildup & Micronutrient Lockup',
          parameterSummary: `Phosphorus measured high at ${val} kg/ha (Reference: 10–25 kg/ha).`,
          guidance:
            'Avoid routine phosphatic fertilizer application this season unless advised by a soil specialist, and monitor crops for potential Zinc deficiency caused by P–Zn antagonism.',
        });
      } else {
        pointsEarned += 15;
      }

      evaluations.push({
        key: 'phosphorus',
        label: 'Phosphorus (P)',
        shortLabel: 'P',
        value: val,
        unit: 'kg/ha',
        measured: true,
        status,
        classification,
        optimalRangeLabel: '10 – 25 kg/ha',
        explanation,
        normalizedPosition: toNormalized(val, minScale, maxScale),
        optimalBandStart: toNormalized(10, minScale, maxScale),
        optimalBandEnd: toNormalized(25, minScale, maxScale),
        minScale,
        maxScale,
      });
    }
  }

  // 3. Potassium (K) — kg/ha (Low <110, Medium/Optimal 110-280, High >280)
  {
    const minScale = 0;
    const maxScale = 450;
    const val = input.potassium;
    if (val === null || Number.isNaN(val)) {
      evaluations.push({
        key: 'potassium',
        label: 'Potassium (K)',
        shortLabel: 'K',
        value: null,
        unit: 'kg/ha',
        measured: false,
        status: 'missing',
        classification: 'Not Measured',
        optimalRangeLabel: '110 – 280 kg/ha',
        explanation: 'Potassium was not included in this soil test report.',
        normalizedPosition: null,
        optimalBandStart: toNormalized(110, minScale, maxScale),
        optimalBandEnd: toNormalized(280, minScale, maxScale),
        minScale,
        maxScale,
      });
    } else {
      pointsPossible += 15;
      let status: ParameterEvaluation['status'] = 'optimal';
      let classification = 'Optimal';
      let explanation = 'Available potassium aids water regulation, stalk strength, and grain filling.';

      if (val < 110) {
        status = 'deficient';
        classification = 'Low (Deficient)';
        explanation = `Measured Potassium (${val} kg/ha) is below 110 kg/ha, reducing drought tolerance and disease resilience.`;
        deficiencies.push('Potassium (K)');
        pointsEarned += 6;
        recommendations.push({
          id: 'rec-k-low',
          parameterKey: 'potassium',
          priority: 'attention',
          title: 'Improve Crop Resilience (Low Potassium)',
          parameterSummary: `Potassium measured at ${val} kg/ha (Reference: 110–280 kg/ha).`,
          guidance:
            'Retain crop residues where feasible and discuss potash supplementation with your local agricultural center, especially for fruiting, tuber, or grain crops.',
        });
      } else if (val > 280) {
        status = 'excess';
        classification = 'High (Rich)';
        explanation = `Measured Potassium (${val} kg/ha) is above 280 kg/ha. Soil reserves are abundant; additional potash is usually unnecessary.`;
        excesses.push('Potassium (K)');
        pointsEarned += 12;
        recommendations.push({
          id: 'rec-k-high',
          parameterKey: 'potassium',
          priority: 'maintain',
          title: 'High Soil Potassium Reserves',
          parameterSummary: `Potassium measured at ${val} kg/ha (Reference: 110–280 kg/ha).`,
          guidance:
            'Your soil already holds ample potassium. Skip extra potash applications unless recommended for high-demand horticultural crops, and balance Calcium/Magnesium nutrition.',
        });
      } else {
        pointsEarned += 15;
      }

      evaluations.push({
        key: 'potassium',
        label: 'Potassium (K)',
        shortLabel: 'K',
        value: val,
        unit: 'kg/ha',
        measured: true,
        status,
        classification,
        optimalRangeLabel: '110 – 280 kg/ha',
        explanation,
        normalizedPosition: toNormalized(val, minScale, maxScale),
        optimalBandStart: toNormalized(110, minScale, maxScale),
        optimalBandEnd: toNormalized(280, minScale, maxScale),
        minScale,
        maxScale,
      });
    }
  }

  // 4. Soil pH — pH units (Acidic <6.5, Neutral/Ideal 6.5-7.5, Alkaline >7.5)
  let phAssessment = 'Soil pH was not measured in this report.';
  {
    const minScale = 3.5;
    const maxScale = 10.5;
    const val = input.soil_ph;
    if (val === null || Number.isNaN(val)) {
      evaluations.push({
        key: 'soil_ph',
        label: 'Soil pH',
        shortLabel: 'pH',
        value: null,
        unit: 'pH',
        measured: false,
        status: 'missing',
        classification: 'Not Measured',
        optimalRangeLabel: '6.5 – 7.5 pH',
        explanation: 'Soil pH was not included in this soil test report.',
        normalizedPosition: null,
        optimalBandStart: toNormalized(6.5, minScale, maxScale),
        optimalBandEnd: toNormalized(7.5, minScale, maxScale),
        minScale,
        maxScale,
      });
    } else {
      pointsPossible += 20;
      let status: ParameterEvaluation['status'] = 'optimal';
      let classification = 'Neutral (Ideal)';
      let explanation = 'Neutral pH (6.5–7.5) maximizes availability of major nutrients and beneficial microbes.';

      if (val < 5.5) {
        status = 'acidic';
        classification = 'Strongly Acidic';
        explanation = `pH ${val} is strongly acidic (<5.5), increasing risk of aluminum/manganese toxicity and locking out Phosphorus.`;
        phAssessment = `Strongly Acidic (pH ${val}) — limits nutrient availability and requires correction.`;
        pointsEarned += 5;
        recommendations.push({
          id: 'rec-ph-acidic',
          parameterKey: 'soil_ph',
          priority: 'attention',
          title: 'Correct Soil Acidity (Low pH)',
          parameterSummary: `Soil pH is strongly acidic at ${val} (Ideal: 6.5–7.5).`,
          guidance:
            'Request a lime-requirement test from a soil testing laboratory before applying agricultural lime or dolomite, and increase organic matter to buffer soil reaction.',
        });
      } else if (val < 6.5) {
        status = 'acidic';
        classification = 'Slightly Acidic';
        explanation = `pH ${val} is mildly acidic (5.5–6.4). Most crops tolerate this, though sensitive legumes perform better near 6.5.`;
        phAssessment = `Slightly Acidic (pH ${val}) — suitable for acid-tolerant crops; monitor over time.`;
        pointsEarned += 14;
        recommendations.push({
          id: 'rec-ph-mild-acidic',
          parameterKey: 'soil_ph',
          priority: 'moderate',
          title: 'Monitor Mild Soil Acidity',
          parameterSummary: `Soil pH is slightly acidic at ${val} (Ideal: 6.5–7.5).`,
          guidance:
            'Avoid acid-forming fertilizers where possible and incorporate organic compost. For pulse crops, check with an advisor whether light liming is beneficial.',
        });
      } else if (val > 8.5) {
        status = 'alkaline';
        classification = 'Strongly Alkaline / Sodic';
        explanation = `pH ${val} is strongly alkaline (>8.5), reducing availability of Iron, Zinc, Manganese, and Phosphorus.`;
        phAssessment = `Strongly Alkaline (pH ${val}) — high risk of micronutrient lockup and poor soil structure.`;
        pointsEarned += 5;
        recommendations.push({
          id: 'rec-ph-alkaline',
          parameterKey: 'soil_ph',
          priority: 'attention',
          title: 'Manage High Soil Alkalinity',
          parameterSummary: `Soil pH is strongly alkaline at ${val} (Ideal: 6.5–7.5).`,
          guidance:
            'Have a laboratory evaluate Gypsum Requirement (GR) and Exchangeable Sodium Percentage (ESP). Incorporating green manure, farmyard manure, and ensuring good drainage helps reclaim alkaline soils.',
        });
      } else if (val > 7.5) {
        status = 'alkaline';
        classification = 'Slightly Alkaline';
        explanation = `pH ${val} is mildly alkaline (7.6–8.5). Phosphorus and Zinc availability may gradually decline.`;
        phAssessment = `Slightly Alkaline (pH ${val}) — watch for Zinc/Iron availability in sensitive crops.`;
        pointsEarned += 14;
        recommendations.push({
          id: 'rec-ph-mild-alkaline',
          parameterKey: 'soil_ph',
          priority: 'moderate',
          title: 'Support Micronutrient Availability in Alkaline Soil',
          parameterSummary: `Soil pH is slightly alkaline at ${val} (Ideal: 6.5–7.5).`,
          guidance:
            'Add organic compost or green manures to gently buffer root-zone pH, and inspect young leaves for signs of Iron or Zinc yellowing.',
        });
      } else {
        phAssessment = `Neutral & Ideal (pH ${val}) — optimal chemical balance for nutrient uptake.`;
        pointsEarned += 20;
      }

      evaluations.push({
        key: 'soil_ph',
        label: 'Soil pH',
        shortLabel: 'pH',
        value: val,
        unit: 'pH',
        measured: true,
        status,
        classification,
        optimalRangeLabel: '6.5 – 7.5 pH',
        explanation,
        normalizedPosition: toNormalized(val, minScale, maxScale),
        optimalBandStart: toNormalized(6.5, minScale, maxScale),
        optimalBandEnd: toNormalized(7.5, minScale, maxScale),
        minScale,
        maxScale,
      });
    }
  }

  // 5. Organic Carbon (OC) — % (Low <0.50%, Medium 0.50-0.75%, Optimal >0.75%)
  {
    const minScale = 0;
    const maxScale = 1.5;
    const val = input.organic_carbon;
    if (val === null || Number.isNaN(val)) {
      evaluations.push({
        key: 'organic_carbon',
        label: 'Organic Carbon (OC)',
        shortLabel: 'OC',
        value: null,
        unit: '%',
        measured: false,
        status: 'missing',
        classification: 'Not Measured',
        optimalRangeLabel: '0.50% – 1.00%',
        explanation: 'Organic Carbon was not included in this soil test report.',
        normalizedPosition: null,
        optimalBandStart: toNormalized(0.5, minScale, maxScale),
        optimalBandEnd: toNormalized(1.0, minScale, maxScale),
        minScale,
        maxScale,
      });
    } else {
      pointsPossible += 15;
      let status: ParameterEvaluation['status'] = 'optimal';
      let classification = 'High / Optimal';
      let explanation = 'Healthy organic carbon improves moisture retention, soil aggregation, and microbial activity.';

      if (val < 0.5) {
        status = 'deficient';
        classification = 'Low (Deficient)';
        explanation = `Organic Carbon (${val}%) is below 0.50%, indicating depleted humus and lower water/nutrient holding capacity.`;
        deficiencies.push('Organic Carbon (OC)');
        pointsEarned += 6;
        recommendations.push({
          id: 'rec-oc-low',
          parameterKey: 'organic_carbon',
          priority: 'attention',
          title: 'Rebuild Soil Organic Matter',
          parameterSummary: `Organic Carbon measured low at ${val}% (Target: ≥ 0.50%).`,
          guidance:
            'Incorporate well-rotted farmyard manure (FYM), vermicompost, crop residue mulching, or short-duration green manuring crops (such as Dhaincha or Sunhemp) between main crop cycles.',
        });
      } else if (val <= 0.75) {
        status = 'optimal';
        classification = 'Medium (Adequate)';
        explanation = `Organic Carbon (${val}%) is in the medium range (0.50%–0.75%). Continued organic additions will sustain soil fertility.`;
        pointsEarned += 13;
      } else {
        pointsEarned += 15;
      }

      evaluations.push({
        key: 'organic_carbon',
        label: 'Organic Carbon (OC)',
        shortLabel: 'OC',
        value: val,
        unit: '%',
        measured: true,
        status,
        classification,
        optimalRangeLabel: '0.50% – 1.00%',
        explanation,
        normalizedPosition: toNormalized(val, minScale, maxScale),
        optimalBandStart: toNormalized(0.5, minScale, maxScale),
        optimalBandEnd: toNormalized(1.0, minScale, maxScale),
        minScale,
        maxScale,
      });
    }
  }

  // 6. Electrical Conductivity (EC) — dS/m (Normal <1.0, Slightly Saline 1.0-2.0, Saline >2.0)
  let salinityAssessment = 'Electrical Conductivity (salinity) was not measured in this report.';
  {
    const minScale = 0;
    const maxScale = 4.5;
    const val = input.electrical_conductivity;
    if (val === null || Number.isNaN(val)) {
      evaluations.push({
        key: 'electrical_conductivity',
        label: 'Electrical Conductivity (EC)',
        shortLabel: 'EC',
        value: null,
        unit: 'dS/m',
        measured: false,
        status: 'missing',
        classification: 'Not Measured',
        optimalRangeLabel: '< 1.0 dS/m',
        explanation: 'Electrical Conductivity was not included in this soil test report.',
        normalizedPosition: null,
        optimalBandStart: toNormalized(0, minScale, maxScale),
        optimalBandEnd: toNormalized(1.0, minScale, maxScale),
        minScale,
        maxScale,
      });
    } else {
      pointsPossible += 15;
      let status: ParameterEvaluation['status'] = 'optimal';
      let classification = 'Normal (Non-Saline)';
      let explanation = 'Soluble salt levels are safe (< 1.0 dS/m) for seed germination and sensitive crops.';

      if (val >= 2.0) {
        status = 'saline';
        classification = val >= 4.0 ? 'Strongly Saline' : 'Saline (High)';
        explanation = `EC (${val} dS/m) indicates high soluble salts that can hinder water uptake and scorch sensitive seedlings.`;
        salinityAssessment = `${classification} (${val} dS/m) — salt accumulation requires leaching and drainage management.`;
        pointsEarned += 4;
        recommendations.push({
          id: 'rec-ec-high',
          parameterKey: 'electrical_conductivity',
          priority: 'attention',
          title: 'Mitigate Soil Salinity Stress',
          parameterSummary: `Electrical Conductivity is elevated at ${val} dS/m (Safe: < 1.0 dS/m).`,
          guidance:
            'Test irrigation water quality for dissolved salts, improve subsurface drainage to leach excess salts safely, and consult your local agricultural extension office regarding salt-tolerant crop varieties.',
        });
      } else if (val >= 1.0) {
        status = 'saline';
        classification = 'Critical / Slightly Saline';
        explanation = `EC (${val} dS/m) is moderately elevated (1.0–2.0 dS/m). Salt-sensitive vegetables and pulses may experience germination stress.`;
        salinityAssessment = `Slightly Saline (${val} dS/m) — monitor irrigation water salinity and avoid salt-heavy fertilizers.`;
        pointsEarned += 10;
        recommendations.push({
          id: 'rec-ec-moderate',
          parameterKey: 'electrical_conductivity',
          priority: 'moderate',
          title: 'Watch Rising Soil Salinity',
          parameterSummary: `Electrical Conductivity measured at ${val} dS/m (Normal: < 1.0 dS/m).`,
          guidance:
            'Ensure uniform irrigation without waterlogging, apply organic mulch to curb surface salt rise from evaporation, and check borewell water EC.',
        });
      } else {
        salinityAssessment = `Non-Saline (${val} dS/m) — safe soluble salt levels for all major crops.`;
        pointsEarned += 15;
      }

      evaluations.push({
        key: 'electrical_conductivity',
        label: 'Electrical Conductivity (EC)',
        shortLabel: 'EC',
        value: val,
        unit: 'dS/m',
        measured: true,
        status,
        classification,
        optimalRangeLabel: '< 1.0 dS/m',
        explanation,
        normalizedPosition: toNormalized(val, minScale, maxScale),
        optimalBandStart: toNormalized(0, minScale, maxScale),
        optimalBandEnd: toNormalized(1.0, minScale, maxScale),
        minScale,
        maxScale,
      });
    }
  }

  // 7. Soil Moisture (Optional) — % (Dry <20%, Optimal 20-65%, Wet >65%)
  {
    const minScale = 0;
    const maxScale = 100;
    const val = input.soil_moisture;
    if (val === null || Number.isNaN(val)) {
      evaluations.push({
        key: 'soil_moisture',
        label: 'Soil Moisture (Optional)',
        shortLabel: 'Moisture',
        value: null,
        unit: '%',
        measured: false,
        status: 'missing',
        classification: 'Not Measured (Optional)',
        optimalRangeLabel: '20% – 65%',
        explanation: 'Optional field moisture reading was not provided.',
        normalizedPosition: null,
        optimalBandStart: toNormalized(20, minScale, maxScale),
        optimalBandEnd: toNormalized(65, minScale, maxScale),
        minScale,
        maxScale,
      });
    } else {
      // Moisture does not penalize long-term lab score heavily, slight weight if measured
      pointsPossible += 5;
      let status: ParameterEvaluation['status'] = 'optimal';
      let classification = 'Optimal Moisture';
      let explanation = 'Soil moisture is in a comfortable range for root aeration and microbial activity.';

      if (val < 20) {
        status = 'dry';
        classification = 'Low / Dry';
        explanation = `Soil moisture (${val}%) is low. Roots may experience water stress before germination or flowering.`;
        pointsEarned += 2;
        recommendations.push({
          id: 'rec-moisture-low',
          parameterKey: 'soil_moisture',
          priority: 'moderate',
          title: 'Conserve Root-Zone Moisture',
          parameterSummary: `Soil Moisture recorded low at ${val}% (Ideal: 20%–65%).`,
          guidance:
            'Plan light, timely irrigation aligned with local weather conditions and consider surface crop-residue mulching to reduce moisture evaporation.',
        });
      } else if (val > 65) {
        status = 'wet';
        classification = 'High / Saturated';
        explanation = `Soil moisture (${val}%) is high, which can reduce root oxygen availability if prolonged.`;
        pointsEarned += 3;
        recommendations.push({
          id: 'rec-moisture-high',
          parameterKey: 'soil_moisture',
          priority: 'moderate',
          title: 'Prevent Root Waterlogging',
          parameterSummary: `Soil Moisture recorded high at ${val}% (Ideal: 20%–65%).`,
          guidance:
            'Hold irrigation until topsoil dries moderately and ensure field bunds and drainage furrows are clear of obstructions.',
        });
      } else {
        pointsEarned += 5;
      }

      evaluations.push({
        key: 'soil_moisture',
        label: 'Soil Moisture (Optional)',
        shortLabel: 'Moisture',
        value: val,
        unit: '%',
        measured: true,
        status,
        classification,
        optimalRangeLabel: '20% – 65%',
        explanation,
        normalizedPosition: toNormalized(val, minScale, maxScale),
        optimalBandStart: toNormalized(20, minScale, maxScale),
        optimalBandEnd: toNormalized(65, minScale, maxScale),
        minScale,
        maxScale,
      });
    }
  }

  const measuredCount = evaluations.filter((e) => e.measured).length;
  const totalParameters = evaluations.length;

  const score =
    pointsPossible > 0 ? Math.round((pointsEarned / pointsPossible) * 100) : null;

  let overallLabel: SoilHealthAnalysis['overallLabel'] = 'Incomplete Data';
  if (score !== null) {
    if (score >= 80 && deficiencies.length === 0) {
      overallLabel = 'Healthy & Balanced';
    } else if (score >= 60) {
      overallLabel = 'Moderate — Needs Targeted Care';
    } else {
      overallLabel = 'Attention Needed';
    }
  }

  if (recommendations.length === 0 && measuredCount > 0) {
    recommendations.push({
      id: 'rec-maintain-balance',
      parameterKey: 'general',
      priority: 'maintain',
      title: 'Maintain Balanced Soil Stewardship',
      parameterSummary: `All ${measuredCount} measured soil parameters are within favorable reference ranges.`,
      guidance:
        'Continue crop rotation, periodic organic matter additions, and annual or seasonal soil laboratory re-testing to keep soil health stable.',
    });
  }

  // Construct clear plain-language summary
  let summaryText = '';
  if (measuredCount === 0) {
    summaryText = 'Enter at least one measured soil laboratory parameter to generate an assessment.';
  } else {
    const parts: string[] = [];
    parts.push(`Assessment based on ${measuredCount} of ${totalParameters} measured soil parameters.`);
    if (deficiencies.length > 0) {
      parts.push(`Deficiencies noted in ${deficiencies.join(', ')}.`);
    }
    if (excesses.length > 0) {
      parts.push(`Elevated levels noted in ${excesses.join(', ')}.`);
    }
    if (deficiencies.length === 0 && excesses.length === 0) {
      parts.push('Measured NPK and Organic Carbon values are well-balanced.');
    }
    summaryText = parts.join(' ');
  }

  return {
    score,
    overallLabel,
    measuredCount,
    totalParameters,
    summaryText,
    deficiencies,
    excesses,
    phAssessment,
    salinityAssessment,
    evaluations,
    recommendations,
  };
}
