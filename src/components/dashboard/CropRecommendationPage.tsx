import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  CloudRain,
  CloudSun,
  Droplets,
  FlaskConical,
  Info,
  Loader2,
  MapPin,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sprout,
  Thermometer,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSoil } from '../../context/SoilContext';
import { useWeather } from '../../context/WeatherContext';
import { useLocationContext } from '../../context/LocationContext';
import { IRRIGATION_METHODS, SOIL_TYPES } from '../../types/farm';
import {
  CURATED_CROP_DATASET,
  CropRequirementProfile,
  GrowingSeason,
  getCurrentIndianSeason,
} from '../../data/cropsDataset';
import {
  CropRecommendationInput,
  CropRecommendationRunResult,
  CropSuitabilityResult,
  SavedCropRecommendationRecord,
  SuitabilityLabel,
  deleteSavedCropRecommendation,
  evaluateCropRecommendations,
  fetchSavedCropRecommendations,
  saveCropRecommendation,
} from '../../services/cropRecommendationService';
import { CropIllustration } from './CropIllustration';
import { DashboardTab } from './Sidebar';

interface CropRecommendationPageProps {
  onBackToDashboard: () => void;
  onSelectTab: (tab: DashboardTab) => void;
}

interface ManualOverrides {
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  soilPh: string;
  temperature: string;
  humidity: string;
  rainfallMm: string;
  soilType: string;
  irrigationMethod: string;
  landAreaAcres: string;
}

const EMPTY_OVERRIDES: ManualOverrides = {
  nitrogen: '',
  phosphorus: '',
  potassium: '',
  soilPh: '',
  temperature: '',
  humidity: '',
  rainfallMm: '',
  soilType: '',
  irrigationMethod: '',
  landAreaAcres: '',
};

const SEASONS: { value: GrowingSeason; label: string; months: string }[] = [
  { value: 'Kharif', label: 'Kharif', months: 'Jun – Oct' },
  { value: 'Rabi', label: 'Rabi', months: 'Nov – Feb' },
  { value: 'Zaid', label: 'Zaid (Summer)', months: 'Mar – May' },
];

function parseOptionalNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function getSuitabilityColorClasses(label: SuitabilityLabel): {
  scoreText: string;
  barBg: string;
  badgeText: string;
} {
  switch (label) {
    case 'Excellent':
      return {
        scoreText: 'text-[#315B3B] dark:text-[#C5EF45]',
        barBg: 'bg-[#315B3B] dark:bg-[#C5EF45]',
        badgeText: 'text-[#254A2E] dark:text-[#C5EF45]',
      };
    case 'Good':
      return {
        scoreText: 'text-[#3D6B35] dark:text-[#A8DF5A]',
        barBg: 'bg-[#5B8A47] dark:bg-[#A8DF5A]',
        badgeText: 'text-[#3D6B35] dark:text-[#A8DF5A]',
      };
    case 'Moderate':
      return {
        scoreText: 'text-amber-700 dark:text-amber-300',
        barBg: 'bg-amber-500',
        badgeText: 'text-amber-700 dark:text-amber-300',
      };
    case 'Low':
    default:
      return {
        scoreText: 'text-[#E8412C] dark:text-red-400',
        barBg: 'bg-[#E8412C]',
        badgeText: 'text-[#E8412C] dark:text-red-400',
      };
  }
}

export const CropRecommendationPage: React.FC<CropRecommendationPageProps> = ({
  onBackToDashboard,
  onSelectTab,
}) => {
  const { user, farmDetails, loadingFarmDetails } = useAuth();
  const { latestSoilTest, loadingSoilTests, soilError } = useSoil();
  const {
    weather,
    loadingWeather,
    weatherError,
    locationUnavailable,
    refreshWeather,
  } = useWeather();
  const { activeLocation } = useLocationContext();

  const [season, setSeason] = useState<GrowingSeason>(() => getCurrentIndianSeason());
  const [overrides, setOverrides] = useState<ManualOverrides>(EMPTY_OVERRIDES);
  const [showAllAdjustments, setShowAllAdjustments] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [runResult, setRunResult] = useState<CropRecommendationRunResult | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);

  const [selectedCropResult, setSelectedCropResult] = useState<CropSuitabilityResult | null>(null);
  const [selectedSavedSnapshot, setSelectedSavedSnapshot] =
    useState<SavedCropRecommendationRecord | null>(null);

  // Saved recommendations state (Supabase + RLS)
  const [savedRecommendations, setSavedRecommendations] = useState<
    SavedCropRecommendationRecord[]
  >([]);
  const [loadingSaved, setLoadingSaved] = useState<boolean>(true);
  const [savedError, setSavedError] = useState<string | null>(null);
  const [usingLocalFallback, setUsingLocalFallback] = useState<boolean>(false);
  const [savingCropId, setSavingCropId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Derive live 7-day forecast rain total from WeatherContext (informational)
  const forecastRain7dMm = useMemo<number | null>(() => {
    if (!weather?.daily || weather.daily.length === 0) return null;
    const sum = weather.daily.reduce((acc, day) => acc + (day.precipitationSum || 0), 0);
    return Math.round(sum * 10) / 10;
  }, [weather]);

  // Existing auto-fetched values from Farm Details, SoilContext, and WeatherContext (never assumes missing values as 0)
  const fetchedData = useMemo(() => {
    const farmAreaRaw =
      farmDetails?.land_area !== undefined &&
      farmDetails?.land_area !== null &&
      String(farmDetails.land_area).trim() !== ''
        ? Number(farmDetails.land_area)
        : null;
    const landAreaAcres =
      farmAreaRaw !== null && Number.isFinite(farmAreaRaw) && farmAreaRaw > 0
        ? farmAreaRaw
        : null;

    const state = farmDetails?.state?.trim() || activeLocation?.state?.trim() || null;
    const district = farmDetails?.district?.trim() || activeLocation?.district?.trim() || null;
    const village = farmDetails?.village?.trim() || activeLocation?.village?.trim() || null;

    return {
      nitrogen:
        latestSoilTest?.nitrogen !== undefined && latestSoilTest?.nitrogen !== null
          ? Number(latestSoilTest.nitrogen)
          : null,
      phosphorus:
        latestSoilTest?.phosphorus !== undefined && latestSoilTest?.phosphorus !== null
          ? Number(latestSoilTest.phosphorus)
          : null,
      potassium:
        latestSoilTest?.potassium !== undefined && latestSoilTest?.potassium !== null
          ? Number(latestSoilTest.potassium)
          : null,
      soilPh:
        latestSoilTest?.soil_ph !== undefined && latestSoilTest?.soil_ph !== null
          ? Number(latestSoilTest.soil_ph)
          : null,
      temperature:
        weather?.current?.temperature !== undefined && weather?.current?.temperature !== null
          ? Math.round(weather.current.temperature * 10) / 10
          : null,
      humidity:
        weather?.current?.humidity !== undefined && weather?.current?.humidity !== null
          ? Math.round(weather.current.humidity)
          : null,
      soilType: farmDetails?.soil_type?.trim() || null,
      irrigationMethod: farmDetails?.irrigation_method?.trim() || null,
      landAreaAcres,
      currentCrops: farmDetails?.current_crops?.trim() || null,
      state,
      district,
      village,
    };
  }, [farmDetails, latestSoilTest, weather, activeLocation]);

  // Identify strictly which fields are missing from saved farm/soil/weather records
  const missingFetchedKeys = useMemo(() => {
    return {
      nitrogen: fetchedData.nitrogen === null,
      phosphorus: fetchedData.phosphorus === null,
      potassium: fetchedData.potassium === null,
      soilPh: fetchedData.soilPh === null,
      temperature: fetchedData.temperature === null,
      humidity: fetchedData.humidity === null,
      rainfallMm: true, // Seasonal rainfall (mm) is not provided by short-range weather API
      soilType: !fetchedData.soilType,
      irrigationMethod: !fetchedData.irrigationMethod,
      landAreaAcres: fetchedData.landAreaAcres === null,
    };
  }, [fetchedData]);

  const missingFetchedCount = useMemo(
    () => Object.values(missingFetchedKeys).filter(Boolean).length,
    [missingFetchedKeys]
  );

  // Merge fetched data with any manual input provided by the farmer
  const effectiveInput = useMemo<CropRecommendationInput>(() => {
    const manualN = parseOptionalNumber(overrides.nitrogen);
    const manualP = parseOptionalNumber(overrides.phosphorus);
    const manualK = parseOptionalNumber(overrides.potassium);
    const manualPh = parseOptionalNumber(overrides.soilPh);
    const manualTemp = parseOptionalNumber(overrides.temperature);
    const manualHum = parseOptionalNumber(overrides.humidity);
    const manualRain = parseOptionalNumber(overrides.rainfallMm);
    const manualArea = parseOptionalNumber(overrides.landAreaAcres);

    return {
      nitrogen: manualN !== null ? manualN : fetchedData.nitrogen,
      phosphorus: manualP !== null ? manualP : fetchedData.phosphorus,
      potassium: manualK !== null ? manualK : fetchedData.potassium,
      soilPh: manualPh !== null ? manualPh : fetchedData.soilPh,
      temperature: manualTemp !== null ? manualTemp : fetchedData.temperature,
      humidity: manualHum !== null ? manualHum : fetchedData.humidity,
      rainfallMm: manualRain,
      forecastRain7dMm,
      soilType: overrides.soilType.trim() || fetchedData.soilType,
      irrigationMethod: overrides.irrigationMethod.trim() || fetchedData.irrigationMethod,
      season,
      state: fetchedData.state,
      district: fetchedData.district,
      village: fetchedData.village,
      landAreaAcres: manualArea !== null ? manualArea : fetchedData.landAreaAcres,
      currentCrops: fetchedData.currentCrops,
    };
  }, [fetchedData, overrides, season, forecastRain7dMm]);

  const hasAnyOverride = useMemo(
    () => Object.values(overrides).some((v) => v.trim() !== ''),
    [overrides]
  );

  const validateEffectiveInput = useCallback((inp: CropRecommendationInput): string | null => {
    if (inp.soilPh !== null && (inp.soilPh < 2.5 || inp.soilPh > 11.5)) {
      return 'Soil pH must be between 2.5 and 11.5.';
    }
    if (inp.nitrogen !== null && (inp.nitrogen < 0 || inp.nitrogen > 2000)) {
      return 'Soil Nitrogen (N) must be between 0 and 2000 kg/ha.';
    }
    if (inp.phosphorus !== null && (inp.phosphorus < 0 || inp.phosphorus > 500)) {
      return 'Soil Phosphorus (P) must be between 0 and 500 kg/ha.';
    }
    if (inp.potassium !== null && (inp.potassium < 0 || inp.potassium > 2000)) {
      return 'Soil Potassium (K) must be between 0 and 2000 kg/ha.';
    }
    if (inp.temperature !== null && (inp.temperature < -10 || inp.temperature > 58)) {
      return 'Temperature must be between -10°C and 58°C.';
    }
    if (inp.humidity !== null && (inp.humidity < 0 || inp.humidity > 100)) {
      return 'Humidity must be between 0% and 100%.';
    }
    if (inp.rainfallMm !== null && (inp.rainfallMm < 0 || inp.rainfallMm > 5000)) {
      return 'Expected seasonal rainfall must be between 0 and 5000 mm.';
    }
    if (inp.landAreaAcres !== null && (inp.landAreaAcres <= 0 || inp.landAreaAcres > 10000)) {
      return 'Land area must be a positive number of acres.';
    }
    return null;
  }, []);

  const runEvaluation = useCallback(
    (inputToEvaluate: CropRecommendationInput) => {
      const err = validateEffectiveInput(inputToEvaluate);
      if (err) {
        setValidationError(err);
        return;
      }
      setValidationError(null);
      setIsEvaluating(true);
      window.setTimeout(() => {
        const result = evaluateCropRecommendations(inputToEvaluate);
        setRunResult(result);
        setIsEvaluating(false);
      }, 140);
    },
    [validateEffectiveInput]
  );

  // Automatically compute initial recommendations once contexts finish loading
  const isInitialDataLoading = loadingFarmDetails || loadingSoilTests || loadingWeather;

  useEffect(() => {
    if (isInitialDataLoading) return;
    const err = validateEffectiveInput(effectiveInput);
    if (!err) {
      setRunResult(evaluateCropRecommendations(effectiveInput));
    }
  }, [isInitialDataLoading, effectiveInput, validateEffectiveInput]);

  // Load farmer's previously saved crop recommendations from Supabase
  const loadSavedRecommendations = useCallback(async () => {
    if (!user?.id) {
      setSavedRecommendations([]);
      setLoadingSaved(false);
      return;
    }
    setLoadingSaved(true);
    setSavedError(null);
    const res = await fetchSavedCropRecommendations(user.id);
    setSavedRecommendations(res.data);
    setSavedError(res.error);
    setUsingLocalFallback(res.isLocalFallback);
    setLoadingSaved(false);
  }, [user?.id]);

  useEffect(() => {
    loadSavedRecommendations();
  }, [loadSavedRecommendations]);

  // Auto-dismiss transient toast feedback
  useEffect(() => {
    if (!actionToast) return;
    const timer = window.setTimeout(() => setActionToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [actionToast]);

  const handleSaveRecommendation = async (cropResult: CropSuitabilityResult) => {
    if (!user?.id || !runResult) return;
    setSavingCropId(cropResult.crop.id);
    const res = await saveCropRecommendation(user.id, cropResult, {
      inputSnapshot: runResult.inputSnapshot,
      dataCompletenessPct: runResult.dataCompletenessPct,
      isDataIncomplete: runResult.isDataIncomplete,
    });
    setSavingCropId(null);

    if (res.error || !res.data) {
      setActionToast({
        type: 'error',
        message: res.error || 'Could not save recommendation right now.',
      });
      return;
    }

    setSavedRecommendations((prev) => [res.data!, ...prev.filter((item) => item.id !== res.data!.id)]);
    setUsingLocalFallback(res.isLocalFallback);
    setActionToast({
      type: 'success',
      message: `${cropResult.crop.name} saved to your account${
        res.isLocalFallback ? ' (stored locally until database migration is applied)' : ''
      }.`,
    });
  };

  const handleDeleteSaved = async (id: string, cropName: string) => {
    if (!user?.id) return;
    setDeletingId(id);
    const res = await deleteSavedCropRecommendation(user.id, id, usingLocalFallback);
    setDeletingId(null);
    if (res.error) {
      setActionToast({ type: 'error', message: res.error });
      return;
    }
    setSavedRecommendations((prev) => prev.filter((r) => r.id !== id));
    if (selectedSavedSnapshot?.id === id) {
      setSelectedSavedSnapshot(null);
    }
    setActionToast({ type: 'success', message: `Removed saved ${cropName} recommendation.` });
  };

  const isRecentlySaved = (cropName: string, score: number): boolean => {
    return savedRecommendations.some(
      (item) =>
        item.crop_name === cropName &&
        item.suitability_score === score &&
        item.input_snapshot?.season === effectiveInput.season
    );
  };

  const locationDisplay = [fetchedData.village, fetchedData.district, fetchedData.state]
    .filter(Boolean)
    .join(', ');

  const hasFarmProfile = Boolean(
    fetchedData.state || fetchedData.district || fetchedData.soilType || fetchedData.irrigationMethod
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Page Header & Primary Action */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:text-[#153226] dark:hover:text-[#D2F65A] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Overview</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
            Crop Recommendation
          </h1>
          <p className="text-sm text-[#5B6777] dark:text-[#D5E0D6]/85 mt-1">
            Discover the right crops for your soil, location and weather.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Season Selector (Segmented Interactive Control) */}
          <div
            role="group"
            aria-label="Select growing season"
            className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/35"
          >
            {SEASONS.map((s) => {
              const active = season === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSeason(s.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#315B3B] text-white dark:bg-[#C5EF45] dark:text-[#153226]'
                      : 'text-[#5B6777] dark:text-[#D5E0D6] hover:text-[#153226] dark:hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          {/* Primary CTA Button */}
          <button
            type="button"
            onClick={() => runEvaluation(effectiveInput)}
            disabled={isEvaluating}
            data-testid="get-crop-recommendations-btn"
            className="px-5 py-2.5 rounded-xl bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-sm font-bold inline-flex items-center gap-2 transition-colors shadow-xs cursor-pointer disabled:opacity-65 whitespace-nowrap"
          >
            {isEvaluating ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sprout className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Get Crop Recommendations</span>
          </button>
        </div>
      </div>

      {/* Feedback Toast */}
      {actionToast && (
        <div
          role="status"
          className={`p-3.5 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-3 ${
            actionToast.type === 'success'
              ? 'bg-[#315B3B]/10 dark:bg-[#C5EF45]/15 border-[#315B3B]/25 dark:border-[#C5EF45]/35 text-[#153226] dark:text-[#F7F5EF]'
              : 'bg-red-50 dark:bg-red-950/50 border-[#E8412C]/35 text-[#E8412C] dark:text-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionToast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45] shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-[#E8412C] shrink-0" />
            )}
            <span>{actionToast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionToast(null)}
            aria-label="Dismiss notification"
            className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Auto-Fetched Farmer Data Strip (Farm Details + Latest Soil Test + Live Weather) */}
      <section aria-label="Connected Farm Data" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. Farm Details Card */}
        <div className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Farm Profile</span>
              </div>
              <span className="text-[11px] font-medium text-[#5B6777] dark:text-[#9CAF88]">
                {loadingFarmDetails ? 'Loading...' : hasFarmProfile ? 'Synced' : 'Missing'}
              </span>
            </div>

            {loadingFarmDetails ? (
              <div className="space-y-2 pt-1 animate-pulse">
                <div className="h-4 w-3/4 rounded bg-[#9CAF88]/20" />
                <div className="h-3 w-1/2 rounded bg-[#9CAF88]/15" />
              </div>
            ) : hasFarmProfile ? (
              <dl className="text-xs space-y-1.5 text-[#2D3748] dark:text-[#D5E0D6]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#5B6777] dark:text-[#9CAF88]">Location</dt>
                  <dd className="font-semibold text-right text-[#153226] dark:text-[#F7F5EF] truncate max-w-[190px]">
                    {locationDisplay || 'Not set'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#5B6777] dark:text-[#9CAF88]">Soil Type</dt>
                  <dd className="font-semibold text-right text-[#153226] dark:text-[#F7F5EF]">
                    {fetchedData.soilType || 'Not set'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#5B6777] dark:text-[#9CAF88]">Irrigation</dt>
                  <dd className="font-semibold text-right text-[#153226] dark:text-[#F7F5EF] truncate max-w-[180px]">
                    {fetchedData.irrigationMethod || 'Not set'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#5B6777] dark:text-[#9CAF88]">Land Area</dt>
                  <dd className="font-semibold text-right tabular-nums text-[#153226] dark:text-[#F7F5EF]">
                    {fetchedData.landAreaAcres ? `${fetchedData.landAreaAcres} acres` : 'Not set'}
                  </dd>
                </div>
                {fetchedData.currentCrops && (
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#5B6777] dark:text-[#9CAF88]">Current Crops</dt>
                    <dd className="font-semibold text-right text-[#153226] dark:text-[#F7F5EF] truncate max-w-[170px]">
                      {fetchedData.currentCrops}
                    </dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] leading-relaxed">
                No saved farm profile found. Save your location, soil type, and irrigation in My Farm or enter missing fields below.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('My Farm')}
            className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:underline self-start cursor-pointer"
          >
            {hasFarmProfile ? 'Update My Farm →' : 'Complete My Farm →'}
          </button>
        </div>

        {/* 2. Latest Soil Health Test Card */}
        <div className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <FlaskConical className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Latest Soil Test</span>
              </div>
              <span className="text-[11px] font-medium text-[#5B6777] dark:text-[#9CAF88]">
                {loadingSoilTests
                  ? 'Loading...'
                  : latestSoilTest
                    ? latestSoilTest.test_date
                    : 'Not Recorded'}
              </span>
            </div>

            {loadingSoilTests ? (
              <div className="space-y-2 pt-1 animate-pulse">
                <div className="h-4 w-2/3 rounded bg-[#9CAF88]/20" />
                <div className="h-3 w-1/2 rounded bg-[#9CAF88]/15" />
              </div>
            ) : soilError ? (
              <p className="text-xs text-[#E8412C] dark:text-red-300 leading-relaxed">
                {soilError}
              </p>
            ) : latestSoilTest ? (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] truncate">
                  {latestSoilTest.sample_label}
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#5B6777] dark:text-[#9CAF88]">N</span>
                    <span className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                      {fetchedData.nitrogen !== null ? `${fetchedData.nitrogen} kg/ha` : 'Missing'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B6777] dark:text-[#9CAF88]">P</span>
                    <span className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                      {fetchedData.phosphorus !== null ? `${fetchedData.phosphorus} kg/ha` : 'Missing'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B6777] dark:text-[#9CAF88]">K</span>
                    <span className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                      {fetchedData.potassium !== null ? `${fetchedData.potassium} kg/ha` : 'Missing'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B6777] dark:text-[#9CAF88]">Soil pH</span>
                    <span className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                      {fetchedData.soilPh !== null ? fetchedData.soilPh.toFixed(1) : 'Missing'}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] leading-relaxed">
                No laboratory soil test values recorded yet. Enter N, P, K, and pH below for this evaluation, or log a report in Soil Analysis.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('Soil Analysis')}
            className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:underline self-start cursor-pointer"
          >
            {latestSoilTest ? 'Open Soil Analysis →' : 'Add Soil Test Report →'}
          </button>
        </div>

        {/* 3. Live Weather Context Card */}
        <div className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow flex flex-col justify-between gap-3">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <CloudSun className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Live Weather</span>
              </div>
              <button
                type="button"
                onClick={() => void refreshWeather()}
                disabled={loadingWeather}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-white cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3 h-3 ${loadingWeather ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            </div>

            {loadingWeather ? (
              <div className="space-y-2 pt-1 animate-pulse">
                <div className="h-4 w-1/2 rounded bg-[#9CAF88]/20" />
                <div className="h-3 w-2/3 rounded bg-[#9CAF88]/15" />
              </div>
            ) : weatherError ? (
              <div className="space-y-1.5">
                <p className="text-xs text-[#E8412C] dark:text-red-300 leading-relaxed">
                  Weather service error: {weatherError}
                </p>
                <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                  You can still enter local temperature and humidity manually below.
                </p>
              </div>
            ) : weather ? (
              <dl className="text-xs space-y-1.5 text-[#2D3748] dark:text-[#D5E0D6] tabular-nums">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#5B6777] dark:text-[#9CAF88]">Temperature</dt>
                  <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                    {fetchedData.temperature}°C
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#5B6777] dark:text-[#9CAF88]">Humidity</dt>
                  <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                    {fetchedData.humidity}%
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#5B6777] dark:text-[#9CAF88]">7-Day Forecast Rain</dt>
                  <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                    {forecastRain7dMm !== null ? `${forecastRain7dMm} mm` : '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#5B6777] dark:text-[#9CAF88]">Weather Station</dt>
                  <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF] truncate max-w-[165px]">
                    {weather.location.shortName}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] leading-relaxed">
                {locationUnavailable
                  ? 'Set your farm location to fetch automatic local weather, or enter temperature and humidity below.'
                  : 'Weather data is currently unavailable. Enter current conditions manually below.'}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectTab('Weather Intelligence')}
            className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:underline self-start cursor-pointer"
          >
            Open Weather Intelligence →
          </button>
        </div>
      </section>

      {/* Missing-Only Manual Inputs & Optional Condition Adjustment Panel */}
      <section
        aria-label="Missing Inputs and Condition Controls"
        className="bg-white dark:bg-[#142B20] rounded-2xl p-5 sm:p-6 border border-[#9CAF88]/35 card-soft-shadow space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#153226] dark:text-[#F7F5EF]">
              {showAllAdjustments
                ? 'Adjust Conditions for Recommendation'
                : missingFetchedCount > 0
                  ? 'Provide Missing Information'
                  : 'All Connected Farm & Soil Inputs Available'}
            </h2>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] mt-0.5">
              {showAllAdjustments
                ? 'Test how changes in soil nutrients, pH, rainfall, or irrigation shift crop suitability. Existing records are never overwritten.'
                : 'Only fields unavailable in your saved farm, soil, or weather data are shown below. Blank fields are never assumed to be zero.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {hasAnyOverride && (
              <button
                type="button"
                onClick={() => {
                  setOverrides(EMPTY_OVERRIDES);
                  setValidationError(null);
                }}
                className="px-3 py-1.5 rounded-lg border border-[#9CAF88]/40 text-xs font-semibold text-[#5B6777] dark:text-[#D5E0D6] hover:text-[#153226] dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowAllAdjustments((prev) => !prev)}
              className="px-3 py-1.5 rounded-lg border border-[#9CAF88]/40 bg-[#F7F5EF] dark:bg-[#0D2018] text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] hover:border-[#315B3B] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45]" aria-hidden="true" />
              <span>{showAllAdjustments ? 'Show Missing Only' : 'Adjust All Inputs'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Inputs Grid — renders ONLY missing fields unless farmer explicitly expands all */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {(showAllAdjustments || missingFetchedKeys.nitrogen) && (
            <div>
              <label
                htmlFor="cr-nitrogen"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Nitrogen (N) <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">kg/ha</span>
              </label>
              <input
                id="cr-nitrogen"
                type="number"
                step="1"
                min="0"
                max="2000"
                value={overrides.nitrogen}
                onChange={(e) => setOverrides((p) => ({ ...p, nitrogen: e.target.value }))}
                placeholder={
                  fetchedData.nitrogen !== null ? `Saved: ${fetchedData.nitrogen}` : 'e.g. 280'
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          )}

          {(showAllAdjustments || missingFetchedKeys.phosphorus) && (
            <div>
              <label
                htmlFor="cr-phosphorus"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Phosphorus (P) <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">kg/ha</span>
              </label>
              <input
                id="cr-phosphorus"
                type="number"
                step="0.5"
                min="0"
                max="500"
                value={overrides.phosphorus}
                onChange={(e) => setOverrides((p) => ({ ...p, phosphorus: e.target.value }))}
                placeholder={
                  fetchedData.phosphorus !== null ? `Saved: ${fetchedData.phosphorus}` : 'e.g. 18'
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          )}

          {(showAllAdjustments || missingFetchedKeys.potassium) && (
            <div>
              <label
                htmlFor="cr-potassium"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Potassium (K) <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">kg/ha</span>
              </label>
              <input
                id="cr-potassium"
                type="number"
                step="1"
                min="0"
                max="2000"
                value={overrides.potassium}
                onChange={(e) => setOverrides((p) => ({ ...p, potassium: e.target.value }))}
                placeholder={
                  fetchedData.potassium !== null ? `Saved: ${fetchedData.potassium}` : 'e.g. 210'
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          )}

          {(showAllAdjustments || missingFetchedKeys.soilPh) && (
            <div>
              <label
                htmlFor="cr-ph"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Soil pH <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">3.0 – 10.5</span>
              </label>
              <input
                id="cr-ph"
                type="number"
                step="0.1"
                min="2.5"
                max="11.5"
                value={overrides.soilPh}
                onChange={(e) => setOverrides((p) => ({ ...p, soilPh: e.target.value }))}
                placeholder={
                  fetchedData.soilPh !== null ? `Saved: ${fetchedData.soilPh}` : 'e.g. 6.8'
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          )}

          {(showAllAdjustments || missingFetchedKeys.soilType) && (
            <div>
              <label
                htmlFor="cr-soil-type"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Soil Type
              </label>
              <select
                id="cr-soil-type"
                value={overrides.soilType}
                onChange={(e) => setOverrides((p) => ({ ...p, soilType: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              >
                <option value="">
                  {fetchedData.soilType ? `Saved: ${fetchedData.soilType}` : 'Select soil type...'}
                </option>
                {SOIL_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}

          {(showAllAdjustments || missingFetchedKeys.irrigationMethod) && (
            <div>
              <label
                htmlFor="cr-irrigation"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Irrigation Availability
              </label>
              <select
                id="cr-irrigation"
                value={overrides.irrigationMethod}
                onChange={(e) => setOverrides((p) => ({ ...p, irrigationMethod: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              >
                <option value="">
                  {fetchedData.irrigationMethod
                    ? `Saved: ${fetchedData.irrigationMethod}`
                    : 'Select irrigation...'}
                </option>
                {IRRIGATION_METHODS.map((im) => (
                  <option key={im} value={im}>
                    {im}
                  </option>
                ))}
              </select>
            </div>
          )}

          {(showAllAdjustments || missingFetchedKeys.temperature) && (
            <div>
              <label
                htmlFor="cr-temp"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Temperature <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">°C</span>
              </label>
              <input
                id="cr-temp"
                type="number"
                step="0.5"
                min="-10"
                max="58"
                value={overrides.temperature}
                onChange={(e) => setOverrides((p) => ({ ...p, temperature: e.target.value }))}
                placeholder={
                  fetchedData.temperature !== null ? `Live: ${fetchedData.temperature}°C` : 'e.g. 26'
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          )}

          {(showAllAdjustments || missingFetchedKeys.humidity) && (
            <div>
              <label
                htmlFor="cr-humidity"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Humidity <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">%</span>
              </label>
              <input
                id="cr-humidity"
                type="number"
                step="1"
                min="0"
                max="100"
                value={overrides.humidity}
                onChange={(e) => setOverrides((p) => ({ ...p, humidity: e.target.value }))}
                placeholder={
                  fetchedData.humidity !== null ? `Live: ${fetchedData.humidity}%` : 'e.g. 62'
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          )}

          {(showAllAdjustments || missingFetchedKeys.rainfallMm) && (
            <div>
              <label
                htmlFor="cr-rainfall"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Expected Seasonal Rain <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">mm</span>
              </label>
              <input
                id="cr-rainfall"
                type="number"
                step="10"
                min="0"
                max="5000"
                value={overrides.rainfallMm}
                onChange={(e) => setOverrides((p) => ({ ...p, rainfallMm: e.target.value }))}
                placeholder="e.g. 650 (optional)"
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          )}

          {(showAllAdjustments || missingFetchedKeys.landAreaAcres) && (
            <div>
              <label
                htmlFor="cr-land-area"
                className="block text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] mb-1"
              >
                Land Area <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">acres</span>
              </label>
              <input
                id="cr-land-area"
                type="number"
                step="0.25"
                min="0.1"
                max="10000"
                value={overrides.landAreaAcres}
                onChange={(e) => setOverrides((p) => ({ ...p, landAreaAcres: e.target.value }))}
                placeholder={
                  fetchedData.landAreaAcres !== null
                    ? `Saved: ${fetchedData.landAreaAcres}`
                    : 'e.g. 3.5'
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] tabular-nums focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          )}
        </div>

        {validationError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-[#E8412C]/35 text-xs text-[#E8412C] dark:text-red-200 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
        )}
      </section>

      {/* Incomplete Data Reliability Notice */}
      {runResult && runResult.isDataIncomplete && (
        <div
          role="status"
          data-testid="incomplete-data-notice"
          className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/70 dark:border-amber-700/60 flex flex-col sm:flex-row sm:items-start gap-3"
        >
          <AlertTriangle
            className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
            <p className="font-bold">
              Incomplete Data Notice — Provisional Suitability Scores ({runResult.dataCompletenessPct}% of factors evaluated)
            </p>
            <p className="text-xs leading-relaxed text-amber-900/90 dark:text-amber-200/90">
              Missing inputs are excluded rather than treated as zero, so these scores should not be treated as fully reliable until the following critical data is provided:{' '}
              <span className="font-semibold">
                {runResult.criticalMissingFields.length > 0
                  ? runResult.criticalMissingFields.join(', ')
                  : runResult.missingFields.join(', ')}
              </span>
              .
            </p>
          </div>
        </div>
      )}

      {/* Recommendation Results Section */}
      <section aria-label="Recommended Crops" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF]">
              Top Suitable Crops for {season} Season
            </h2>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
              Rule-based agronomic evaluation across {CURATED_CROP_DATASET.length} curated Maharashtra &amp; Indian crops
              {runResult ? ` · ${runResult.dataCompletenessPct}% input coverage` : ''}
            </p>
          </div>
        </div>

        {isInitialDataLoading || isEvaluating ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white dark:bg-[#142B20] rounded-2xl border border-[#9CAF88]/30 overflow-hidden animate-pulse"
              >
                <div className="h-40 bg-[#9CAF88]/20" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-1/2 bg-[#9CAF88]/25 rounded" />
                  <div className="h-3 w-full bg-[#9CAF88]/15 rounded" />
                  <div className="h-3 w-4/5 bg-[#9CAF88]/15 rounded" />
                  <div className="h-9 w-full bg-[#9CAF88]/20 rounded-xl mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : runResult && runResult.noSuitableCrops ? (
          <div
            data-testid="no-suitable-crops-state"
            className="bg-white dark:bg-[#142B20] rounded-2xl p-8 border border-[#E8412C]/35 card-soft-shadow text-center max-w-2xl mx-auto space-y-3"
          >
            <AlertTriangle className="w-10 h-10 text-[#E8412C] mx-auto" aria-hidden="true" />
            <h3 className="text-lg font-bold text-[#153226] dark:text-[#F7F5EF]">
              No Suitable Crops Matched Current Conditions
            </h3>
            <p className="text-sm text-[#5B6777] dark:text-[#D5E0D6] leading-relaxed">
              {runResult.noSuitableReason}
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setOverrides(EMPTY_OVERRIDES);
                  setShowAllAdjustments(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#315B3B] text-white text-xs font-bold cursor-pointer hover:bg-[#153226]"
              >
                Review Inputs
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('Soil Analysis')}
                className="px-4 py-2 rounded-xl border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] cursor-pointer"
              >
                Check Soil Health Analysis
              </button>
            </div>
          </div>
        ) : runResult && runResult.recommendations.length > 0 ? (
          <div
            data-testid="crop-recommendations-grid"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
          >
            {runResult.recommendations.map((item, idx) => {
              const colors = getSuitabilityColorClasses(item.suitabilityLabel);
              const alreadySaved = isRecentlySaved(item.crop.name, item.suitabilityScore);
              const isSaving = savingCropId === item.crop.id;

              return (
                <article
                  key={item.crop.id}
                  data-testid={`crop-card-${item.crop.id}`}
                  className="group bg-white dark:bg-[#142B20] rounded-2xl border border-[#9CAF88]/30 card-soft-shadow overflow-hidden flex flex-col justify-between transition-colors"
                >
                  <div>
                    {/* Visual Header */}
                    <div className="relative">
                      <CropIllustration
                        imageKey={item.crop.imageKey}
                        cropName={item.crop.name}
                        className="h-40"
                      />
                      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                        <div>
                          <p className="text-[11px] font-semibold text-white/80">
                            #{idx + 1} · {item.crop.category}
                          </p>
                          <h3 className="text-lg font-extrabold text-white leading-tight">
                            {item.crop.name}
                          </h3>
                          <p className="text-xs text-white/85">{item.crop.localName}</p>
                        </div>
                        <div className="text-right bg-[#153226]/85 backdrop-blur-xs px-2.5 py-1.5 rounded-xl border border-white/15 shrink-0">
                          <div className="text-lg font-extrabold text-white leading-none tabular-nums">
                            {item.suitabilityScore}
                            <span className="text-[11px] font-medium text-white/70">/100</span>
                          </div>
                          <div className="text-[10px] font-bold text-[#C5EF45] mt-0.5">
                            {runResult.isDataIncomplete
                              ? `Provisional (${item.suitabilityLabel})`
                              : item.suitabilityLabel}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Score Bar & Core Compatibility Grid */}
                    <div className="p-5 space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                            {runResult.isDataIncomplete
                              ? 'Provisional Match (Partial Data)'
                              : 'Suitability Match'}
                          </span>
                          <span className={`font-bold tabular-nums ${colors.badgeText}`}>
                            {item.suitabilityLabel} ({item.suitabilityScore}%)
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#F7F5EF] dark:bg-[#0D2018] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${colors.barBg}`}
                            style={{ width: `${item.suitabilityScore}%` }}
                          />
                        </div>
                      </div>

                      {/* Key Metrics — Clean Unboxed Two-Column Spec Table */}
                      <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 pt-1 border-t border-[#9CAF88]/20 text-xs">
                        <div>
                          <dt className="text-[#5B6777] dark:text-[#9CAF88]">Soil Match</dt>
                          <dd className="font-bold text-[#153226] dark:text-[#F7F5EF] mt-0.5">
                            {item.soilCompatibility}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#5B6777] dark:text-[#9CAF88]">Weather Match</dt>
                          <dd className="font-bold text-[#153226] dark:text-[#F7F5EF] mt-0.5">
                            {item.weatherCompatibility}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#5B6777] dark:text-[#9CAF88]">Water Need</dt>
                          <dd className="font-bold text-[#153226] dark:text-[#F7F5EF] mt-0.5">
                            {item.crop.waterRequirement}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[#5B6777] dark:text-[#9CAF88]">Growing Season</dt>
                          <dd className="font-bold text-[#153226] dark:text-[#F7F5EF] mt-0.5">
                            {item.crop.preferredSeasons.join(' / ')}
                          </dd>
                        </div>
                      </dl>

                      {/* Key Reasons */}
                      <div className="space-y-1.5 pt-2 border-t border-[#9CAF88]/20">
                        <h4 className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
                          Why Recommended
                        </h4>
                        <ul className="space-y-1 text-xs text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">
                          {item.reasons.slice(0, 3).map((reason, rIdx) => (
                            <li key={rIdx} className="flex items-start gap-1.5">
                              <CheckCircle2
                                className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Unsuitable Conditions & Precautions */}
                      {(item.unsuitableConditions.length > 0 || item.precautions.length > 0) && (
                        <div className="space-y-1.5 pt-2 border-t border-[#9CAF88]/20">
                          <h4 className="text-xs font-bold text-[#E8412C] dark:text-amber-300">
                            Important Precautions
                          </h4>
                          <ul className="space-y-1 text-xs text-[#5B6777] dark:text-[#D5E0D6]/90 leading-relaxed">
                            {[...item.unsuitableConditions, ...item.precautions]
                              .slice(0, 2)
                              .map((prec, pIdx) => (
                                <li key={pIdx} className="flex items-start gap-1.5">
                                  <AlertTriangle
                                    className="w-3.5 h-3.5 text-[#E8412C] dark:text-amber-400 shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                  <span>{prec}</span>
                                </li>
                              ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="px-5 py-3.5 bg-[#F7F5EF]/70 dark:bg-[#0D2018]/65 border-t border-[#9CAF88]/20 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCropResult(item)}
                      data-testid={`view-details-${item.crop.id}`}
                      className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/40 hover:border-[#315B3B] text-xs font-bold text-[#153226] dark:text-[#F7F5EF] transition-colors cursor-pointer"
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleSaveRecommendation(item)}
                      disabled={isSaving || !user}
                      data-testid={`save-crop-${item.crop.id}`}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                        alreadySaved
                          ? 'bg-[#9CAF88]/25 text-[#153226] dark:text-[#C5EF45] border border-[#9CAF88]/40'
                          : 'bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226]'
                      }`}
                    >
                      {isSaving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : alreadySaved ? (
                        <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{alreadySaved ? 'Saved' : 'Save Crop'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {/* Transparent Agricultural Reference Disclaimer */}
        <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] leading-relaxed flex items-start gap-1.5 pt-1">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#315B3B] dark:text-[#C5EF45]" aria-hidden="true" />
          <span>
            Recommendations use a transparent rule-based comparison against general agricultural reference ranges. Crop performance, yield, and market returns depend on local seed varieties, pest pressure, management, and rainfall distribution and are not guaranteed.
          </span>
        </p>
      </section>

      {/* Saved Recommendations Section */}
      <section
        aria-label="Saved Recommendations"
        className="bg-white dark:bg-[#142B20] rounded-2xl p-5 sm:p-6 border border-[#9CAF88]/30 card-soft-shadow space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF]">
              Saved Recommendations
            </h2>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
              Previous crop recommendations saved to your farmer account
              {usingLocalFallback ? ' · Local cache active until crop_recommendations table is applied' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadSavedRecommendations()}
            disabled={loadingSaved}
            className="text-xs font-semibold text-[#315B3B] dark:text-[#C5EF45] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer hover:underline disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingSaved ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {savedError && (
          <div
            role="alert"
            className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-[#E8412C]/35 text-xs text-[#E8412C] dark:text-red-200 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{savedError}</span>
          </div>
        )}

        {loadingSaved ? (
          <div className="space-y-2.5 animate-pulse">
            {[1, 2].map((row) => (
              <div key={row} className="h-14 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018]" />
            ))}
          </div>
        ) : savedRecommendations.length === 0 ? (
          <div className="py-8 text-center space-y-2 border border-dashed border-[#9CAF88]/40 rounded-xl bg-[#F7F5EF]/50 dark:bg-[#0D2018]/40">
            <Bookmark className="w-6 h-6 text-[#9CAF88] mx-auto" aria-hidden="true" />
            <p className="text-sm font-semibold text-[#153226] dark:text-[#F7F5EF]">
              No saved crop recommendations yet
            </p>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] max-w-md mx-auto">
              Click “Save Crop” on any recommended crop card above to bookmark it with a snapshot of your soil, farm, and weather conditions.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#9CAF88]/20">
            {savedRecommendations.map((rec) => {
              const snap = rec.input_snapshot || {};
              const savedDate = new Date(rec.created_at).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              });
              const matchingProfile = CURATED_CROP_DATASET.find(
                (c) => c.id === snap.cropId || c.name.toLowerCase() === rec.crop_name.toLowerCase()
              );

              return (
                <div
                  key={rec.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
                        {rec.crop_name}
                      </span>
                      <span className="text-xs text-[#5B6777] dark:text-[#9CAF88]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] tabular-nums">
                        Score {rec.suitability_score}/100
                        {snap.suitabilityLabel ? ` (${snap.suitabilityLabel})` : ''}
                      </span>
                      <span className="text-xs text-[#5B6777] dark:text-[#9CAF88]" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-xs text-[#5B6777] dark:text-[#9CAF88] tabular-nums">
                        {savedDate}
                      </span>
                    </div>

                    <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 truncate">
                      {[
                        snap.season ? `${snap.season} season` : null,
                        snap.soilType || null,
                        snap.soilPh !== null && snap.soilPh !== undefined
                          ? `pH ${Number(snap.soilPh).toFixed(1)}`
                          : null,
                        snap.temperature !== null && snap.temperature !== undefined
                          ? `${snap.temperature}°C`
                          : null,
                        snap.district ? `${snap.district}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Saved input snapshot'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedSavedSnapshot(rec)}
                      className="px-3 py-1.5 rounded-lg border border-[#9CAF88]/40 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF] hover:border-[#315B3B] cursor-pointer"
                    >
                      View Snapshot
                    </button>
                    {matchingProfile && runResult && (
                      <button
                        type="button"
                        onClick={() => {
                          const found = runResult.allEvaluated.find(
                            (e) => e.crop.id === matchingProfile.id
                          );
                          if (found) setSelectedCropResult(found);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#F7F5EF] dark:bg-[#0D2018] text-xs font-semibold text-[#315B3B] dark:text-[#C5EF45] hover:underline cursor-pointer"
                      >
                        Crop Guide
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDeleteSaved(rec.id, rec.crop_name)}
                      disabled={deletingId === rec.id}
                      aria-label={`Delete saved ${rec.crop_name} recommendation`}
                      className="p-1.5 rounded-lg text-[#5B6777] hover:text-[#E8412C] hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {deletingId === rec.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Crop Details Modal */}
      {selectedCropResult && (
        <CropDetailsModal
          result={selectedCropResult}
          isDataIncomplete={Boolean(runResult?.isDataIncomplete)}
          isSaved={isRecentlySaved(
            selectedCropResult.crop.name,
            selectedCropResult.suitabilityScore
          )}
          isSaving={savingCropId === selectedCropResult.crop.id}
          onSave={() => void handleSaveRecommendation(selectedCropResult)}
          onClose={() => setSelectedCropResult(null)}
        />
      )}

      {/* Saved Snapshot Modal */}
      {selectedSavedSnapshot && (
        <SavedSnapshotModal
          record={selectedSavedSnapshot}
          cropProfile={
            CURATED_CROP_DATASET.find(
              (c) =>
                c.id === selectedSavedSnapshot.input_snapshot?.cropId ||
                c.name.toLowerCase() === selectedSavedSnapshot.crop_name.toLowerCase()
            ) || null
          }
          onClose={() => setSelectedSavedSnapshot(null)}
        />
      )}
    </div>
  );
};

/* ============================================================================
   Crop Details Modal
   ============================================================================ */

interface CropDetailsModalProps {
  result: CropSuitabilityResult;
  isDataIncomplete: boolean;
  isSaved: boolean;
  isSaving: boolean;
  onSave: () => void;
  onClose: () => void;
}

const CropDetailsModal: React.FC<CropDetailsModalProps> = ({
  result,
  isDataIncomplete,
  isSaved,
  isSaving,
  onSave,
  onClose,
}) => {
  const { crop } = result;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#0D2018]/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-details-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#142B20] border border-[#9CAF88]/35 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Visual Banner */}
        <div className="relative shrink-0">
          <CropIllustration imageKey={crop.imageKey} cropName={crop.name} className="h-44 sm:h-48" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close crop details"
            className="absolute top-3 right-3 p-2 rounded-full bg-[#153226]/80 hover:bg-[#153226] text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-white/80">
                {crop.category} · {crop.localName}
              </p>
              <h2
                id="crop-details-title"
                className="text-2xl font-extrabold text-white leading-tight"
              >
                {crop.name}
              </h2>
            </div>
            <div className="bg-[#153226]/90 px-3 py-1.5 rounded-xl border border-white/15 text-right shrink-0">
              <div className="text-lg font-extrabold text-white tabular-nums leading-none">
                {result.suitabilityScore}/100
              </div>
              <div className="text-[11px] font-bold text-[#C5EF45] mt-0.5">
                {result.suitabilityLabel}
                {isDataIncomplete ? ' (Provisional)' : ''}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable Details Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* General Reference Ranges Notice */}
          <div className="p-3.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] border border-[#9CAF88]/35 text-xs text-[#2D3748] dark:text-[#D5E0D6] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong>General Reference Ranges:</strong> The temperature, rainfall, soil pH, and duration values below are general agricultural reference ranges that vary by seed variety, soil depth, and local conditions. Yield or financial returns are not guaranteed.
            </span>
          </div>

          {/* Core Agronomic Specifications Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F7F5EF]/75 dark:bg-[#0D2018]/75 border border-[#9CAF88]/25 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <Thermometer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Suitable Temperature</span>
              </div>
              <p className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                {crop.temperatureC.idealMin} – {crop.temperatureC.idealMax}°C
              </p>
              <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] tabular-nums">
                Tolerable: {crop.temperatureC.tolerableMin}–{crop.temperatureC.tolerableMax}°C
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F5EF]/75 dark:bg-[#0D2018]/75 border border-[#9CAF88]/25 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <CloudRain className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Rainfall Requirement</span>
              </div>
              <p className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                {crop.rainfallMm.idealMin} – {crop.rainfallMm.idealMax} mm
              </p>
              <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                General seasonal reference
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F5EF]/75 dark:bg-[#0D2018]/75 border border-[#9CAF88]/25 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Soil pH Range</span>
              </div>
              <p className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                pH {crop.soilPh.idealMin.toFixed(1)} – {crop.soilPh.idealMax.toFixed(1)}
              </p>
              <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] tabular-nums">
                NPK Demand: N {crop.nutrientDemand.nitrogen} · P {crop.nutrientDemand.phosphorus} · K {crop.nutrientDemand.potassium}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F5EF]/75 dark:bg-[#0D2018]/75 border border-[#9CAF88]/25 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Suitable Sowing Season</span>
              </div>
              <p className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
                {crop.sowingSeasonLabel}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F5EF]/75 dark:bg-[#0D2018]/75 border border-[#9CAF88]/25 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Approximate Duration</span>
              </div>
              <p className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                {crop.approximateDuration}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F5EF]/75 dark:bg-[#0D2018]/75 border border-[#9CAF88]/25 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Water Requirement</span>
              </div>
              <p className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
                {crop.waterRequirement}
              </p>
            </div>
          </div>

          {/* Ideal Soil & Water Descriptions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
                Ideal Soil Conditions
              </h3>
              <p className="text-[#2D3748] dark:text-[#D5E0D6]">{crop.idealSoilDescription}</p>
              <p className="text-[#5B6777] dark:text-[#9CAF88]">
                Preferred soil types: {crop.idealSoilTypes.join(', ')}
              </p>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
                Water &amp; Irrigation Requirements
              </h3>
              <p className="text-[#2D3748] dark:text-[#D5E0D6]">
                {crop.waterAndIrrigationDescription}
              </p>
              <p className="text-[#5B6777] dark:text-[#9CAF88]">{crop.regionalRelevance}</p>
            </div>
          </div>

          {/* Factor-by-Factor Evaluation Breakdown */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
              How Your Farm Conditions Matched
            </h3>
            <div className="overflow-x-auto border border-[#9CAF88]/25 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-[#F7F5EF] dark:bg-[#0D2018] text-[#5B6777] dark:text-[#9CAF88]">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">Factor</th>
                    <th className="py-2.5 px-3 font-semibold">Your Value</th>
                    <th className="py-2.5 px-3 font-semibold">General Reference</th>
                    <th className="py-2.5 px-3 font-semibold">Evaluation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#9CAF88]/20 text-[#2D3748] dark:text-[#D5E0D6]">
                  {result.factorBreakdown.map((f) => (
                    <tr key={f.key}>
                      <td className="py-2.5 px-3 font-semibold text-[#153226] dark:text-[#F7F5EF] whitespace-nowrap">
                        {f.label}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums whitespace-nowrap">{f.inputDisplay}</td>
                      <td className="py-2.5 px-3 tabular-nums">{f.referenceDisplay}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`font-semibold ${
                            f.status === 'match'
                              ? 'text-[#315B3B] dark:text-[#C5EF45]'
                              : f.status === 'partial'
                                ? 'text-amber-700 dark:text-amber-300'
                                : f.status === 'mismatch'
                                  ? 'text-[#E8412C] dark:text-red-400'
                                  : 'text-[#5B6777] dark:text-[#9CAF88]'
                          }`}
                        >
                          {f.status === 'match'
                            ? 'Well Matched'
                            : f.status === 'partial'
                              ? 'Moderate Fit'
                              : f.status === 'mismatch'
                                ? 'Unsuitable / Limitation'
                                : 'Not Measured'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Important Cultivation Considerations & Precautions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
                Important Cultivation Considerations
              </h3>
              <ul className="space-y-1.5 text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">
                {crop.cultivationConsiderations.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-[#E8412C] dark:text-amber-300">
                Precautions &amp; Limitations
              </h3>
              <ul className="space-y-1.5 text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">
                {[...result.unsuitableConditions, ...result.precautions].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#E8412C] dark:text-amber-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-4 bg-[#F7F5EF] dark:bg-[#0D2018] border-t border-[#9CAF88]/25 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="px-4 py-2 rounded-xl bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            {isSaving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isSaved ? (
              <BookmarkCheck className="w-3.5 h-3.5" />
            ) : (
              <Bookmark className="w-3.5 h-3.5" />
            )}
            <span>{isSaved ? 'Saved to Account' : 'Save Recommendation'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   Saved Snapshot Modal
   ============================================================================ */

interface SavedSnapshotModalProps {
  record: SavedCropRecommendationRecord;
  cropProfile: CropRequirementProfile | null;
  onClose: () => void;
}

const SavedSnapshotModal: React.FC<SavedSnapshotModalProps> = ({
  record,
  cropProfile,
  onClose,
}) => {
  const snap = record.input_snapshot || {};

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#0D2018]/65 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-snapshot-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#142B20] border border-[#9CAF88]/35 rounded-3xl shadow-2xl max-w-xl w-full max-h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#9CAF88]/25 flex items-center justify-between gap-3">
          <div>
            <h3
              id="saved-snapshot-title"
              className="text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF]"
            >
              {record.crop_name} — Saved Snapshot
            </h3>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] tabular-nums">
              Suitability Score: {record.suitability_score}/100 · Saved{' '}
              {new Date(record.created_at).toLocaleString('en-IN')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved snapshot"
            className="p-2 rounded-full hover:bg-[#F7F5EF] dark:hover:bg-[#0D2018] cursor-pointer"
          >
            <X className="w-4 h-4 text-[#5B6777] dark:text-[#9CAF88]" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-xs">
          {snap.isDataIncomplete && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300/60 text-amber-900 dark:text-amber-100">
              Saved with partial input data ({snap.dataCompletenessPct ?? '—'}% coverage).
            </div>
          )}

          <div className="space-y-2">
            <h4 className="font-bold text-sm text-[#153226] dark:text-[#F7F5EF]">
              Recorded Reasons
            </h4>
            <ul className="space-y-1.5 text-[#2D3748] dark:text-[#D5E0D6]">
              {record.recommendation_reasons.map((r, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45] shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-sm text-[#153226] dark:text-[#F7F5EF]">
              Conditions Snapshot Used
            </h4>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 p-3.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0D2018] tabular-nums">
              <div>
                <dt className="text-[#5B6777] dark:text-[#9CAF88]">Season</dt>
                <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                  {snap.season || 'Not recorded'}
                </dd>
              </div>
              <div>
                <dt className="text-[#5B6777] dark:text-[#9CAF88]">Soil Type</dt>
                <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                  {snap.soilType || 'Not recorded'}
                </dd>
              </div>
              <div>
                <dt className="text-[#5B6777] dark:text-[#9CAF88]">N / P / K (kg/ha)</dt>
                <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                  {snap.nitrogen ?? '—'} / {snap.phosphorus ?? '—'} / {snap.potassium ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#5B6777] dark:text-[#9CAF88]">Soil pH</dt>
                <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                  {snap.soilPh !== null && snap.soilPh !== undefined
                    ? Number(snap.soilPh).toFixed(1)
                    : 'Not recorded'}
                </dd>
              </div>
              <div>
                <dt className="text-[#5B6777] dark:text-[#9CAF88]">Temp / Humidity</dt>
                <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                  {snap.temperature ?? '—'}°C / {snap.humidity ?? '—'}%
                </dd>
              </div>
              <div>
                <dt className="text-[#5B6777] dark:text-[#9CAF88]">Irrigation</dt>
                <dd className="font-semibold text-[#153226] dark:text-[#F7F5EF]">
                  {snap.irrigationMethod || 'Not recorded'}
                </dd>
              </div>
            </dl>
          </div>

          {cropProfile && (
            <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
              Reference duration: {cropProfile.approximateDuration} · Sowing:{' '}
              {cropProfile.sowingSeasonLabel}
            </p>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#9CAF88]/25 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#315B3B] text-white text-xs font-bold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
