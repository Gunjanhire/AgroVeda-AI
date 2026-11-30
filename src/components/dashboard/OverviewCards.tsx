import React, { useMemo } from 'react';
import {
  Leaf,
  Map as MapIcon,
  CloudSun,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Droplets,
  Wind,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useWeather } from '../../context/WeatherContext';
import { useSoil } from '../../context/SoilContext';
import { useLanguage } from '../../context/LanguageContext';
import { getWeatherCodeInfo } from '../../services/weatherService';
import { analyzeSoilTest } from '../../services/soilAnalysisService';
import { WeatherConditionIcon } from './WeatherVisuals';
import { getDynamicWeatherTheme } from './weatherTheme';
import { DashboardTab } from './Sidebar';

import cropsBgImg from '../../assets/images/agri_soil_health_1794467372203.jpg';
import aerialFarmImg from '../../assets/images/agri_crop_canopy_1794467372593.jpg';
import alertsBackdropImg from '../../assets/images/crop_wheat_ears_1794468292489.jpg';

interface OverviewCardsProps {
  onSelectTab: (tab: DashboardTab) => void;
}

export const OverviewCards: React.FC<OverviewCardsProps> = ({ onSelectTab }) => {
  const { farmDetails, loadingFarmDetails } = useAuth();
  const { weather, insights, loadingWeather, locationUnavailable } = useWeather();
  const { latestSoilTest, soilBookings } = useSoil();
  const { t } = useLanguage();
  const oc = t.dashboard.overviewCards;

  const currentCondition = weather ? getWeatherCodeInfo(weather.current.weatherCode) : null;
  const weatherTheme = getDynamicWeatherTheme(currentCondition?.type);

  // 1. My Crops (from farm_details.current_crops)
  const savedCropsText = farmDetails?.current_crops?.trim() || '';
  const cropList = useMemo(() => {
    if (!savedCropsText) return [];
    return savedCropsText
      .split(/[,/]+/)
      .map((c) => c.trim())
      .filter(Boolean);
  }, [savedCropsText]);

  // 2. Farm Area (from farm_details.land_area + location)
  const landArea =
    farmDetails?.land_area && Number(farmDetails.land_area) > 0
      ? Number(farmDetails.land_area)
      : null;
  const farmLocation =
    farmDetails?.village || farmDetails?.district || farmDetails?.state
      ? [farmDetails.village, farmDetails.district, farmDetails.state].filter(Boolean).join(', ')
      : null;

  // 4. Active Farm Alerts (derived strictly from live Weather, Soil Analysis & Bookings)
  const activeAlerts = useMemo(() => {
    const list: {
      level: 'critical' | 'warning';
      label: string;
      detail: string;
      target: DashboardTab;
    }[] = [];

    insights
      .filter((item) => item.severity === 'warning' || item.severity === 'caution')
      .forEach((item) => {
        list.push({
          level: item.severity === 'warning' ? 'critical' : 'warning',
          label: item.title,
          detail: item.summary,
          target: 'Weather Intelligence',
        });
      });

    if (latestSoilTest) {
      const soilEval = analyzeSoilTest(latestSoilTest);
      const flagged = soilEval.evaluations.filter(
        (e) => e.measured && (e.status === 'deficient' || e.status === 'excess')
      );
      if (flagged.length > 0) {
        const hasDeficient = flagged.some((f) => f.status === 'deficient');
        list.push({
          level: hasDeficient ? 'critical' : 'warning',
          label: `${flagged.length} Soil Parameter${flagged.length > 1 ? 's' : ''} Flagged`,
          detail: flagged
            .map((f) => `${f.label}: ${f.classification}`)
            .slice(0, 2)
            .join(' · '),
          target: 'Soil Analysis',
        });
      }
    }

    const pendingBookings = soilBookings.filter((b) => b.status === 'pending');
    if (pendingBookings.length > 0) {
      list.push({
        level: 'warning',
        label: 'Soil Lab Request Pending',
        detail: `Booking ${pendingBookings[0].booking_id} awaiting confirmation`,
        target: 'Soil Analysis',
      });
    }

    return list;
  }, [insights, latestSoilTest, soilBookings]);

  const hasCriticalAlert = activeAlerts.some((a) => a.level === 'critical');
  const hasWarningAlert = activeAlerts.length > 0 && !hasCriticalAlert;
  const primaryAlert = activeAlerts[0] || null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {/* 1. MY CROPS — Seedling Photography + Forest Green Overlay */}
      <button
        type="button"
        onClick={() => onSelectTab('My Farm')}
        className="group relative overflow-hidden rounded-3xl p-5 sm:p-6 text-left text-white min-h-[210px] flex flex-col justify-between shadow-[0_14px_32px_-12px_rgba(21,50,38,0.28)] border border-[#9CAF88]/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
      >
        <img
          src={cropsBgImg}
          alt="Hands nurturing young green crop seedling"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#153226]/95 via-[#315B3B]/80 to-[#153226]/65 pointer-events-none"
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C5EF45]">
            {oc.myCrops}
          </span>
          <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-[#C5EF45] shrink-0">
            <Leaf className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="relative z-10 my-3">
          {loadingFarmDetails ? (
            <div className="h-7 w-32 rounded-lg bg-white/20 animate-pulse" />
          ) : cropList.length > 0 ? (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-2xl font-extrabold tracking-tight text-white truncate">
                  {cropList[0]}
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C5EF45] text-[#153226] tabular-nums shrink-0">
                  {cropList.length} {cropList.length > 1 ? oc.cropPlural : oc.cropSingular}
                </span>
              </div>
              <p className="text-xs text-white/85 mt-1.5 line-clamp-2 leading-relaxed">
                {savedCropsText}
              </p>
            </>
          ) : (
            <>
              <div className="font-display text-xl font-extrabold text-white">
                {oc.noCropsSaved}
              </div>
              <p className="text-xs text-white/80 mt-1 leading-relaxed">
                {oc.addCropsPrompt}
              </p>
            </>
          )}
        </div>

        <div className="relative z-10 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-white/85">
          <span className="truncate pr-2">
            {farmDetails?.soil_type || oc.soilTypePending}
          </span>
          <span className="font-bold text-[#C5EF45] inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
            <span>{cropList.length > 0 ? oc.manage : oc.setUp}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </button>

      {/* 2. FARM AREA — Aerial Farmland Imagery + Forest Overlay */}
      <button
        type="button"
        onClick={() => onSelectTab('My Farm')}
        className="group relative overflow-hidden rounded-3xl p-5 sm:p-6 text-left text-white min-h-[210px] flex flex-col justify-between shadow-[0_14px_32px_-12px_rgba(21,50,38,0.28)] border border-[#9CAF88]/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
      >
        <img
          src={aerialFarmImg}
          alt="Aerial view of irrigated green agricultural farmland"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#153226]/95 via-[#1E3F27]/80 to-[#153226]/60 pointer-events-none"
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C5EF45]">
            {oc.farmArea}
          </span>
          <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-[#C5EF45] shrink-0">
            <MapIcon className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="relative z-10 my-3">
          {loadingFarmDetails ? (
            <div className="h-8 w-28 rounded-lg bg-white/20 animate-pulse" />
          ) : landArea !== null ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums tracking-tight">
                  {landArea}
                </span>
                <span className="text-sm font-bold text-[#C5EF45]">{oc.acres}</span>
              </div>
              <p className="text-xs text-white/85 mt-1.5 flex items-start gap-1.5 line-clamp-2 leading-relaxed">
                <MapPin className="w-3.5 h-3.5 text-[#C5EF45] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{farmLocation || oc.locationSaved}</span>
              </p>
            </>
          ) : (
            <>
              <div className="font-display text-xl font-extrabold text-white">
                {oc.areaNotConfigured}
              </div>
              <p className="text-xs text-white/80 mt-1 leading-relaxed">
                {oc.registerAreaPrompt}
              </p>
            </>
          )}
        </div>

        <div className="relative z-10 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-white/85">
          <span className="truncate pr-2">
            {farmDetails?.irrigation_method || oc.irrigationPending}
          </span>
          <span className="font-bold text-[#C5EF45] inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
            <span>{landArea !== null ? oc.editFarm : oc.addArea}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </button>

      {/* 3. WEATHER TODAY — Dynamic Weather Background Imagery */}
      <button
        type="button"
        onClick={() => onSelectTab('Weather Intelligence')}
        className="group relative overflow-hidden rounded-3xl p-5 sm:p-6 text-left text-white min-h-[210px] flex flex-col justify-between shadow-[0_14px_32px_-12px_rgba(21,50,38,0.28)] border border-white/20 hover:-translate-y-1 transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
      >
        <img
          src={weatherTheme.bgImage}
          alt={weatherTheme.bgAlt}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br ${weatherTheme.cardOverlayClass} pointer-events-none transition-colors duration-500`}
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/95">
            {oc.weatherToday}
          </span>
          <div className="w-10 h-10 rounded-2xl bg-white/18 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0">
            {weather ? (
              <WeatherConditionIcon
                code={weather.current.weatherCode}
                isDay={weather.current.isDay}
                className="w-5 h-5"
              />
            ) : (
              <CloudSun className="w-5 h-5 text-white" aria-hidden="true" />
            )}
          </div>
        </div>

        <div className="relative z-10 my-3">
          {loadingWeather && !weather ? (
            <div className="h-8 w-28 rounded-lg bg-white/20 animate-pulse" />
          ) : weather ? (
            <>
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums tracking-tight">
                  {weather.current.temperature}°C
                </span>
                <span className="text-xs font-bold text-white/95 truncate">
                  {currentCondition?.label}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-white/90 tabular-nums">
                <span className="inline-flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
                  {weather.current.humidity}%
                </span>
                <span className="inline-flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
                  {weather.current.windSpeed} km/h
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="font-display text-xl font-extrabold text-white">
                {locationUnavailable ? oc.locationNeeded : oc.weatherUnavailable}
              </div>
              <p className="text-xs text-white/85 mt-1 leading-relaxed">
                {oc.pickLocationPrompt}
              </p>
            </>
          )}
        </div>

        <div className="relative z-10 pt-3 border-t border-white/18 flex items-center justify-between text-xs text-white/90">
          <span className="truncate pr-2">
            {weather ? weather.location.shortName : oc.liveOpenMeteo}
          </span>
          <span className="font-bold text-white inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
            <span>{oc.forecast}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </button>

      {/* 4. ACTIVE FARM ALERTS — Blurred Agricultural Backdrop + Amber/Red Severity */}
      <button
        type="button"
        onClick={() => onSelectTab(primaryAlert ? primaryAlert.target : 'Farm Insights')}
        className="group relative overflow-hidden rounded-3xl p-5 sm:p-6 text-left text-white min-h-[210px] flex flex-col justify-between shadow-[0_14px_32px_-12px_rgba(21,50,38,0.28)] border border-white/20 hover:-translate-y-1 transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
      >
        <img
          src={alertsBackdropImg}
          alt="Wheat crop field backdrop"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center blur-[2px] scale-105 opacity-45 transition-transform duration-700 group-hover:scale-110 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br pointer-events-none ${
            hasCriticalAlert
              ? 'from-[#7F1D1D]/92 via-[#E8412C]/82 to-[#450A0A]/94'
              : hasWarningAlert
              ? 'from-amber-700/92 via-amber-800/86 to-stone-950/94'
              : 'from-[#315B3B]/92 via-[#24462C]/88 to-[#153226]/95'
          }`}
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/95">
            {oc.activeFarmAlerts}
          </span>
          <div
            className={`w-10 h-10 rounded-2xl backdrop-blur-md border flex items-center justify-center shrink-0 ${
              hasCriticalAlert
                ? 'bg-[#E8412C]/35 border-red-200/40 text-white'
                : hasWarningAlert
                ? 'bg-amber-400/30 border-amber-200/40 text-amber-100'
                : 'bg-white/15 border-white/25 text-[#C5EF45]'
            }`}
          >
            {activeAlerts.length > 0 ? (
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
        </div>

        <div className="relative z-10 my-3">
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums tracking-tight">
              {activeAlerts.length}
            </span>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                hasCriticalAlert
                  ? 'bg-white text-[#E8412C]'
                  : hasWarningAlert
                  ? 'bg-amber-300 text-amber-950'
                  : 'bg-[#C5EF45] text-[#153226]'
              }`}
            >
              {hasCriticalAlert
                ? oc.criticalAttention
                : hasWarningAlert
                ? oc.warning
                : oc.allClear}
            </span>
          </div>

          <p className="text-xs text-white/90 mt-2 line-clamp-2 leading-relaxed">
            {primaryAlert
              ? `${primaryAlert.label} — ${primaryAlert.detail}`
              : oc.noAlertsDetail}
          </p>
        </div>

        <div className="relative z-10 pt-3 border-t border-white/18 flex items-center justify-between text-xs text-white/90">
          <span className="truncate pr-2">
            {activeAlerts.length > 0 ? oc.fromLiveChecks : oc.monitoringActive}
          </span>
          <span className="font-bold text-white inline-flex items-center gap-1 shrink-0 group-hover:translate-x-0.5 transition-transform">
            <span>{oc.inspect}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </button>
    </div>
  );
};
