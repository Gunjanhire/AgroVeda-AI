import React, { useMemo, useState } from 'react';
import {
  Sprout,
  ScanSearch,
  Lightbulb,
  User,
  Settings,
  ArrowLeft,
  ArrowRight,
  MapPin,
  FlaskConical,
  CloudSun,
  AlertTriangle,
  CheckCircle2,
  Upload,
  Info,
  Phone,
  Mail,
  Save,
  Wheat,
  Sun,
  Moon,
  Languages,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLocationContext } from '../../context/LocationContext';
import { useWeather } from '../../context/WeatherContext';
import { useSoil } from '../../context/SoilContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { LANGUAGE_OPTIONS } from '../../i18n/translations';
import { analyzeSoilTest } from '../../services/soilAnalysisService';
import { DashboardTab } from './Sidebar';

interface SubViewProps {
  onBackToOverview: () => void;
  onSelectTab: (tab: DashboardTab) => void;
}

/* 1. Crop Recommendation View (Grounded in Saved Farm & Soil Context) */
export const CropRecommendationView: React.FC<SubViewProps> = ({
  onBackToOverview,
  onSelectTab,
}) => {
  const { farmDetails } = useAuth();
  const { latestSoilTest } = useSoil();
  const { weather } = useWeather();
  const { t } = useLanguage();
  const sv = t.dashboard.subViews;

  const hasFarmProfile = Boolean(farmDetails?.state && farmDetails?.district);
  const soilAnalysis = useMemo(
    () => (latestSoilTest ? analyzeSoilTest(latestSoilTest) : null),
    [latestSoilTest]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onBackToOverview}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:text-[#153226] dark:hover:text-[#D2F65A] mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{sv.backToOverview}</span>
          </button>
          <h2 className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
            {sv.cropRecTitle}
          </h2>
          <p className="text-sm text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
            {sv.cropRecSubtitle}
          </p>
        </div>
      </div>

      {/* Inputs Summary from Saved User Records */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#315B3B] dark:text-[#C5EF45]">
            <MapPin className="w-4 h-4" />
            <span>{sv.savedFarmProfile}</span>
          </div>
          {hasFarmProfile && farmDetails ? (
            <div className="text-xs text-[#2D3748] dark:text-[#D5E0D6] space-y-1 pt-1">
              <p className="font-bold text-sm text-[#153226] dark:text-[#F7F5EF]">
                {farmDetails.district}, {farmDetails.state}
              </p>
              <p>Soil Texture: {farmDetails.soil_type || 'Not specified'}</p>
              <p>Irrigation: {farmDetails.irrigation_method || 'Not specified'}</p>
              <p>Active Crops: {farmDetails.current_crops || 'None listed'}</p>
            </div>
          ) : (
            <div className="space-y-2 pt-1">
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">{sv.noFarmProfile}</p>
              <button
                type="button"
                onClick={() => onSelectTab('My Farm')}
                className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] underline cursor-pointer"
              >
                {sv.completeMyFarm}
              </button>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#315B3B] dark:text-[#C5EF45]">
            <FlaskConical className="w-4 h-4" />
            <span>{sv.latestSoilData}</span>
          </div>
          {latestSoilTest && soilAnalysis ? (
            <div className="text-xs text-[#2D3748] dark:text-[#D5E0D6] space-y-1 pt-1">
              <p className="font-bold text-sm text-[#153226] dark:text-[#F7F5EF]">
                {latestSoilTest.sample_label} ({latestSoilTest.test_date})
              </p>
              <p>Status: {soilAnalysis.overallLabel}</p>
              <p className="tabular-nums">
                N: {latestSoilTest.nitrogen ?? '--'} · P: {latestSoilTest.phosphorus ?? '--'} · K:{' '}
                {latestSoilTest.potassium ?? '--'} · pH: {latestSoilTest.soil_ph ?? '--'}
              </p>
            </div>
          ) : (
            <div className="space-y-2 pt-1">
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">{sv.noSoilTest}</p>
              <button
                type="button"
                onClick={() => onSelectTab('Soil Analysis')}
                className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] underline cursor-pointer"
              >
                {sv.enterSoilResults}
              </button>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#315B3B] dark:text-[#C5EF45]">
            <CloudSun className="w-4 h-4" />
            <span>{sv.liveWeatherContext}</span>
          </div>
          {weather ? (
            <div className="text-xs text-[#2D3748] dark:text-[#D5E0D6] space-y-1 pt-1">
              <p className="font-bold text-sm text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                {weather.current.temperature}°C · {weather.location.shortName}
              </p>
              <p>{t.dashboard.weatherCard.humidity}: {weather.current.humidity}%</p>
              <p>{t.dashboard.weatherCard.wind}: {weather.current.windSpeed} km/h</p>
            </div>
          ) : (
            <div className="space-y-2 pt-1">
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">{sv.weatherNotLoaded}</p>
              <button
                type="button"
                onClick={() => onSelectTab('Weather Intelligence')}
                className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] underline cursor-pointer"
              >
                {sv.openWeatherIntel}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Honest AI Recommendation Engine Readiness Card */}
      <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-11 h-11 rounded-2xl bg-[#9CAF88]/20 text-[#315B3B] dark:text-[#C5EF45] flex items-center justify-center shrink-0">
            <Sprout className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-[#153226] dark:text-[#F7F5EF]">
              {sv.cropEngineTitle}
            </h3>
            <p className="text-xs sm:text-sm text-[#5B6777] dark:text-[#D5E0D6]/85 leading-relaxed">
              {sv.cropEngineDesc}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectTab('My Farm')}
          className="px-5 py-3 rounded-xl bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-xs font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          {sv.updateFarmProfile}
        </button>
      </div>
    </div>
  );
};

/* 2. Disease Detection View (Local Leaf Preview + Honest AI Status) */
export const DiseaseDetectionView: React.FC<SubViewProps> = ({ onBackToOverview }) => {
  const { t } = useLanguage();
  const sv = t.dashboard.subViews;
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:text-[#153226] dark:hover:text-[#D2F65A] mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{sv.backToOverview}</span>
        </button>
        <h2 className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
          {sv.diseaseTitle}
        </h2>
        <p className="text-sm text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
          {sv.diseaseSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#142B20] rounded-2xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-5">
          <label className="block border-2 border-dashed border-[#9CAF88]/55 hover:border-[#315B3B] dark:hover:border-[#C5EF45] rounded-2xl p-8 text-center bg-[#F7F5EF]/60 dark:bg-[#0B1913]/60 transition-colors cursor-pointer">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/35 flex items-center justify-center text-[#315B3B] dark:text-[#C5EF45] mx-auto mb-3">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
              {selectedFileName ? selectedFileName : sv.selectLeafPhoto}
            </p>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] mt-1">
              {sv.photoFormatHint}
            </p>
          </label>

          {previewUrl && (
            <div className="rounded-2xl overflow-hidden border border-[#9CAF88]/35 bg-[#153226]/5 dark:bg-[#0B1913] max-h-80 flex items-center justify-center">
              <img
                src={previewUrl}
                alt="Selected crop leaf for screening"
                className="max-h-80 w-auto object-contain"
              />
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#142B20] rounded-2xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#9CAF88]/20 text-[#315B3B] dark:text-[#C5EF45] flex items-center justify-center">
              <ScanSearch className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-[#153226] dark:text-[#F7F5EF]">
              {sv.visionStatusTitle}
            </h3>
            <p className="text-xs sm:text-sm text-[#5B6777] dark:text-[#D5E0D6]/85 leading-relaxed">
              {sv.visionStatusDesc}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 text-xs text-[#2D3748] dark:text-[#D5E0D6] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45] shrink-0 mt-0.5" />
            <span>{sv.kvkTip}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 3. Farm Insights View (Aggregates Real Weather + Real Soil Analysis Insights) */
export const FarmInsightsView: React.FC<SubViewProps> = ({
  onBackToOverview,
  onSelectTab,
}) => {
  const { insights, weather } = useWeather();
  const { latestSoilTest } = useSoil();
  const { t } = useLanguage();
  const sv = t.dashboard.subViews;

  const soilAnalysis = useMemo(
    () => (latestSoilTest ? analyzeSoilTest(latestSoilTest) : null),
    [latestSoilTest]
  );

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:text-[#153226] dark:hover:text-[#D2F65A] mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{sv.backToOverview}</span>
        </button>
        <h2 className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
          {sv.farmInsightsTitle}
        </h2>
        <p className="text-sm text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
          {sv.farmInsightsSubtitle}
        </p>
      </div>

      {/* Weather Insights Section */}
      <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#9CAF88]/20">
          <div className="flex items-center gap-2.5">
            <CloudSun className="w-5 h-5 text-[#315B3B] dark:text-[#C5EF45]" />
            <h3 className="text-base font-bold text-[#153226] dark:text-[#F7F5EF]">
              {sv.weatherAdvisoriesTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('Weather Intelligence')}
            className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:underline cursor-pointer"
          >
            {sv.fullWeatherLink}
          </button>
        </div>

        {weather && insights.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((ins) => (
              <div
                key={ins.id}
                className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  {ins.severity === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-[#E8412C] shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45] shrink-0" />
                  )}
                  <span className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">{ins.title}</span>
                </div>
                <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">{ins.summary}</p>
                <p className="text-xs font-semibold text-[#315B3B] dark:text-[#9CAF88]">{ins.actionTip}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
            {sv.weatherAdvisoriesEmpty}
          </p>
        )}
      </div>

      {/* Soil Insights Section */}
      <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#9CAF88]/20">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="w-5 h-5 text-[#315B3B] dark:text-[#C5EF45]" />
            <h3 className="text-base font-bold text-[#153226] dark:text-[#F7F5EF]">
              {sv.soilRecTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('Soil Analysis')}
            className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:underline cursor-pointer"
          >
            {sv.fullSoilLink}
          </button>
        </div>

        {soilAnalysis && soilAnalysis.recommendations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {soilAnalysis.recommendations.map((rec) => (
              <div
                key={rec.title}
                className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45] shrink-0" />
                  <span className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">{rec.title}</span>
                </div>
                <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">{rec.guidance}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
            {sv.soilRecEmpty}
          </p>
        )}
      </div>
    </div>
  );
};

/* 4. My Profile Inline View */
export const MyProfileView: React.FC<SubViewProps> = ({
  onBackToOverview,
  onSelectTab,
}) => {
  const { user, profile, farmDetails, updateProfile } = useAuth();
  const { navLocationLabel, openLocationPicker } = useLocationContext();
  const { t } = useLanguage();
  const sv = t.dashboard.subViews;

  const [fullName, setFullName] = useState(
    profile?.full_name || user?.user_metadata?.full_name || ''
  );
  const [mobile, setMobile] = useState(
    profile?.mobile || user?.user_metadata?.mobile || ''
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    const { error } = await updateProfile({ full_name: fullName, mobile });
    setSaving(false);
    if (error) {
      setFeedback({ type: 'err', msg: error.message });
    } else {
      setFeedback({ type: 'ok', msg: sv.profileUpdatedSuccess });
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:text-[#153226] dark:hover:text-[#D2F65A] mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{sv.backToOverview}</span>
        </button>
        <h2 className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
          {sv.myProfileTitle}
        </h2>
        <p className="text-sm text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
          {sv.myProfileSubtitle}
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-[#142B20] rounded-2xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-5"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-[#9CAF88]/20">
          <div className="w-11 h-11 rounded-2xl bg-[#315B3B] text-[#C5EF45] flex items-center justify-center font-extrabold">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#153226] dark:text-[#F7F5EF]">
              {profile?.full_name || user?.email || 'Farmer Account'}
            </h3>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5" />
              <span>{profile?.email || user?.email}</span>
            </p>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              feedback.type === 'ok'
                ? 'bg-[#9CAF88]/20 text-[#153226] dark:text-[#F7F5EF] border border-[#9CAF88]'
                : 'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.msg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#153226] dark:text-[#9CAF88] mb-1.5">
              {sv.fullNameLabel}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#153226] dark:text-[#9CAF88] mb-1.5">
              {sv.mobileLabel}
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#5B6777] dark:text-[#9CAF88] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder={sv.mobilePlaceholder}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/35 text-sm text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/70 dark:placeholder-[#9CAF88]/60 focus:outline-hidden focus:ring-2 focus:ring-[#315B3B] dark:focus:ring-[#C5EF45]"
              />
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-[#2D3748] dark:text-[#D5E0D6] min-w-0">
            <Wheat className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45] shrink-0" />
            <span className="truncate">
              {sv.savedFarmLabel}{' '}
              <strong className="text-[#153226] dark:text-[#F7F5EF]">
                {farmDetails?.district && farmDetails?.state
                  ? `${farmDetails.district}, ${farmDetails.state}${
                      Number(farmDetails.land_area) > 0
                        ? ` (${farmDetails.land_area} ${t.dashboard.overviewCards.acres})`
                        : ''
                    }`
                  : navLocationLabel || sv.notConfiguredYet}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openLocationPicker()}
              className="text-xs font-bold text-[#E8412C] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pick on Map / GPS</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('My Farm')}
              className="text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:underline cursor-pointer"
            >
              {sv.editFarmDetailsLink}
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-xs font-extrabold cursor-pointer disabled:opacity-60 transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? sv.saving : sv.saveProfileChanges}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

/* 5. Settings View */
export const SettingsView: React.FC<SubViewProps & { onOpenProfileModal: () => void }> = ({
  onBackToOverview,
  onSelectTab,
  onOpenProfileModal,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const sv = t.dashboard.subViews;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <button
          type="button"
          onClick={onBackToOverview}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#315B3B] dark:text-[#C5EF45] hover:text-[#153226] dark:hover:text-[#D2F65A] mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{sv.backToOverview}</span>
        </button>
        <h2 className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
          {sv.settingsTitle}
        </h2>
        <p className="text-sm text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
          {sv.settingsSubtitle}
        </p>
      </div>

      <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow divide-y divide-[#9CAF88]/20">
        {/* Website Theme Setting (Light / Dark) */}
        <div className="pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF] flex items-center gap-2">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-[#C5EF45]" />
              ) : (
                <Sun className="w-4 h-4 text-[#315B3B]" />
              )}
              <span>{sv.websiteThemeTitle}</span>
            </h3>
            <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
              {sv.websiteThemeDesc}
            </p>
          </div>
          <div
            role="radiogroup"
            aria-label={sv.websiteThemeTitle}
            className="inline-flex items-center gap-1.5 bg-[#F7F5EF] dark:bg-[#0B1913] p-1 rounded-xl border border-[#9CAF88]/30 self-start sm:self-auto"
          >
            <button
              type="button"
              role="radio"
              aria-checked={theme === 'light'}
              data-testid="settings-theme-light"
              onClick={() => setTheme('light')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                theme === 'light'
                  ? 'bg-[#315B3B] text-white shadow-xs'
                  : 'text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sv.themeLight}</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={theme === 'dark'}
              data-testid="settings-theme-dark"
              onClick={() => setTheme('dark')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#C5EF45] text-[#153226] shadow-xs'
                  : 'text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{sv.themeDark}</span>
            </button>
          </div>
        </div>

        {/* Display Language Preference (English Default, Hindi, Marathi) */}
        <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF] flex items-center gap-2">
              <Languages className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45]" />
              <span>{sv.languageTitle}</span>
            </h3>
            <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
              {sv.languageDesc}
            </p>
          </div>
          <div
            role="radiogroup"
            aria-label={sv.languageTitle}
            className="flex flex-wrap items-center gap-1.5 bg-[#F7F5EF] dark:bg-[#0B1913] p-1 rounded-xl border border-[#9CAF88]/30 self-start sm:self-auto"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const isSelected = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  data-testid={`settings-language-${opt.code}`}
                  onClick={() => setLanguage(opt.code)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#315B3B] dark:bg-[#C5EF45] text-white dark:text-[#153226] shadow-xs'
                      : 'text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF]'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF] flex items-center gap-2">
              <Settings className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45]" />
              <span>{sv.accountInfoTitle}</span>
            </h3>
            <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
              {sv.accountInfoDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="px-4 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 dark:hover:bg-[#1E3B2C] border border-[#9CAF88]/35 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
          >
            <span>{sv.editProfileBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
              {sv.farmLocationTitle}
            </h3>
            <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
              {sv.farmLocationDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('My Farm')}
            className="px-4 py-2 rounded-xl bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-xs font-bold text-white dark:text-[#153226] inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer transition-colors"
          >
            <span>{sv.openMyFarmBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
