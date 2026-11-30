import React from 'react';
import {
  MapPin,
  Droplets,
  Wind,
  CloudRain,
  ArrowRight,
  RefreshCw,
  Wheat,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';
import { useLanguage } from '../../context/LanguageContext';
import { getWeatherCodeInfo } from '../../services/weatherService';
import { WeatherConditionIcon } from './WeatherVisuals';
import { WeatherConditionType } from '../../types/weather';

import heroImg from '../../assets/images/hero_panoramic_farm_1794555769721.jpg';
import sunnyImg from '../../assets/images/weather_sunny_field_1794555771783.jpg';
import cloudyImg from '../../assets/images/weather_cloudy_sky_1794555772455.jpg';
import rainyImg from '../../assets/images/weather_rainy_field_1794555771139.jpg';
import stormImg from '../../assets/images/weather_storm_sky_1794555771704.jpg';

interface WeatherHeroBannerProps {
  farmerName: string;
  farmLocation: string | null;
  onNavigateToMyFarm: () => void;
  onOpenWeatherPage: () => void;
}

type HeroAtmosphereMode =
  | 'rainy'
  | 'sunny'
  | 'cloudy'
  | 'partly_cloudy'
  | 'thunderstorm'
  | 'foggy'
  | 'default';

interface HeroSceneConfig {
  mode: HeroAtmosphereMode;
  bgImage: string;
  bgAlt: string;
  scrimClass: string;
  bottomScrimClass: string;
  accentPillClass: string;
}

function getHeroSceneConfig(type?: WeatherConditionType): HeroSceneConfig {
  switch (type) {
    case 'rain':
    case 'heavy_rain':
    case 'drizzle':
      return {
        mode: 'rainy',
        bgImage: rainyImg,
        bgAlt: 'Rain showers falling over lush green agricultural fields',
        scrimClass: 'bg-gradient-to-r from-slate-950/82 via-blue-950/58 to-slate-900/32',
        bottomScrimClass: 'bg-gradient-to-t from-slate-950/76 via-transparent to-slate-900/20',
        accentPillClass: 'bg-sky-400/25 text-sky-100 border-sky-300/40',
      };

    case 'clear':
      return {
        mode: 'sunny',
        bgImage: sunnyImg,
        bgAlt: 'Bright golden morning sunlight shining across vibrant green farmland',
        scrimClass: 'bg-gradient-to-r from-[#153226]/78 via-[#315B3B]/48 to-amber-500/18',
        bottomScrimClass: 'bg-gradient-to-t from-[#153226]/72 via-transparent to-amber-200/12',
        accentPillClass: 'bg-amber-300/25 text-amber-50 border-amber-200/45',
      };

    case 'cloudy':
    case 'snow':
      return {
        mode: 'cloudy',
        bgImage: cloudyImg,
        bgAlt: 'Cool overcast sky drifting above green agricultural pastures',
        scrimClass: 'bg-gradient-to-r from-slate-950/78 via-slate-800/56 to-sky-900/36',
        bottomScrimClass: 'bg-gradient-to-t from-slate-950/72 via-transparent to-slate-800/24',
        accentPillClass: 'bg-slate-200/25 text-slate-100 border-slate-200/35',
      };

    case 'partly_cloudy':
      return {
        mode: 'partly_cloudy',
        bgImage: heroImg,
        bgAlt: 'Sunlit farmland beneath blue skies and drifting white clouds',
        scrimClass: 'bg-gradient-to-r from-[#153226]/78 via-sky-900/50 to-amber-400/18',
        bottomScrimClass: 'bg-gradient-to-t from-[#153226]/72 via-transparent to-sky-400/10',
        accentPillClass: 'bg-sky-300/25 text-sky-50 border-amber-200/40',
      };

    case 'thunderstorm':
      return {
        mode: 'thunderstorm',
        bgImage: stormImg,
        bgAlt: 'Dramatic dark thunderstorm clouds above open agricultural fields',
        scrimClass: 'bg-gradient-to-r from-slate-950/86 via-indigo-950/70 to-slate-900/52',
        bottomScrimClass: 'bg-gradient-to-t from-slate-950/82 via-transparent to-indigo-950/32',
        accentPillClass: 'bg-indigo-300/25 text-indigo-100 border-indigo-200/40',
      };

    case 'fog':
      return {
        mode: 'foggy',
        bgImage: cloudyImg,
        bgAlt: 'Morning agricultural landscape veiled in soft misty fog',
        scrimClass: 'bg-gradient-to-r from-[#153226]/78 via-slate-800/56 to-slate-600/42',
        bottomScrimClass: 'bg-gradient-to-t from-[#153226]/74 via-transparent to-slate-300/18',
        accentPillClass: 'bg-emerald-200/25 text-emerald-50 border-emerald-200/35',
      };

    default:
      return {
        mode: 'default',
        bgImage: heroImg,
        bgAlt: 'Panoramic view of lush green Indian farmland',
        scrimClass: 'bg-gradient-to-r from-[#153226]/86 via-[#315B3B]/66 to-[#153226]/40',
        bottomScrimClass: 'bg-gradient-to-t from-[#153226]/78 via-transparent to-transparent',
        accentPillClass: 'bg-white/15 text-white border-white/25',
      };
  }
}

const RAIN_DROP_KEYS = Array.from({ length: 56 }, (_, i) => i);
const SUN_MOTE_KEYS = Array.from({ length: 6 }, (_, i) => i);

/**
 * Soft-edged multi-lobed SVG cloud silhouette for clearly visible drifting sky motion.
 */
const AtmosphericCloudSvg: React.FC<{
  fill: string;
  className?: string;
}> = ({ fill, className = '' }) => (
  <svg
    viewBox="0 0 360 120"
    className={`blur-[2px] ${className}`}
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M42 104h276c23 0 42-16 42-36 0-18-16-33-37-36-7-19-28-32-53-32-19 0-37 8-46 21-10-8-24-13-39-13-29 0-53 18-58 42-5-2-11-3-17-3-24 0-43 16-43 35 0 12 9 22 25 22z"
      fill={fill}
    />
  </svg>
);

export const WeatherHeroBanner: React.FC<WeatherHeroBannerProps> = ({
  farmerName,
  farmLocation,
  onNavigateToMyFarm,
  onOpenWeatherPage,
}) => {
  const {
    weather,
    loadingWeather,
    weatherError,
    locationUnavailable,
    savedLocationLabel,
    refreshWeather,
  } = useWeather();

  const { t } = useLanguage();
  const h = t.dashboard.hero;

  const conditionInfo = weather
    ? getWeatherCodeInfo(weather.current.weatherCode)
    : null;

  const scene = getHeroSceneConfig(conditionInfo?.type);
  const locationDisplay =
    farmLocation ||
    savedLocationLabel ||
    weather?.location.displayName ||
    h.registeredFarmFallback;

  const rainChance =
    weather?.daily?.[0]?.precipitationProbability ??
    weather?.hourly?.[0]?.precipitationProbability ??
    0;

  const showRain = scene.mode === 'rainy' || scene.mode === 'thunderstorm';
  const showHeavyRain =
    scene.mode === 'thunderstorm' || conditionInfo?.type === 'heavy_rain';
  const showClouds =
    scene.mode === 'rainy' ||
    scene.mode === 'cloudy' ||
    scene.mode === 'partly_cloudy' ||
    scene.mode === 'thunderstorm';
  const showSun = scene.mode === 'sunny' || scene.mode === 'partly_cloudy';
  const showFog =
    scene.mode === 'foggy' || scene.mode === 'cloudy' || scene.mode === 'rainy';
  const showLightning = scene.mode === 'thunderstorm';

  const cloudFillPrimary =
    scene.mode === 'thunderstorm'
      ? 'rgba(15, 23, 42, 0.78)'
      : scene.mode === 'rainy'
      ? 'rgba(51, 65, 85, 0.65)'
      : scene.mode === 'cloudy'
      ? 'rgba(226, 232, 240, 0.44)'
      : 'rgba(255, 255, 255, 0.36)';

  const cloudFillSecondary =
    scene.mode === 'thunderstorm'
      ? 'rgba(30, 27, 75, 0.72)'
      : scene.mode === 'rainy'
      ? 'rgba(71, 85, 105, 0.56)'
      : scene.mode === 'cloudy'
      ? 'rgba(203, 213, 225, 0.38)'
      : 'rgba(255, 255, 255, 0.28)';

  return (
    <section
      aria-label="Dashboard Welcome and Live Weather"
      data-weather-mode={scene.mode}
      className="relative overflow-hidden rounded-3xl min-h-[300px] sm:min-h-[330px] flex items-end shadow-[0_24px_54px_-18px_rgba(21,50,38,0.34)] border border-[#9CAF88]/30 transition-colors duration-700"
    >
      {/* Layer 0: Dynamic Weather Agricultural Landscape Backdrop */}
      <img
        key={scene.bgImage}
        src={scene.bgImage}
        alt={scene.bgAlt}
        referrerPolicy="no-referrer"
        className="absolute inset-0 z-0 w-full h-full object-cover object-center pointer-events-none select-none transition-opacity duration-700"
      />

      {/* Layer 1: Atmospheric Gradient Readability Overlays (Lighter on sky/right so effects shine) */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 z-[1] pointer-events-none transition-colors duration-700 ${scene.scrimClass}`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 z-[1] pointer-events-none transition-colors duration-700 ${scene.bottomScrimClass}`}
      />

      {/* =====================================================================
          Layer 2: Animated Live Atmospheric Weather Effects (Above Scrim)
          ===================================================================== */}
      <div
        aria-hidden="true"
        data-testid="weather-animation-layers"
        className="absolute inset-0 z-[2] overflow-hidden pointer-events-none select-none"
      >
        {/* SUNNY & PARTLY CLOUDY: Pulsating Sun Glow, Moving Light Beams & Warm Shimmer */}
        {showSun && (
          <>
            {/* Ambient warm atmospheric brightness pulse */}
            <div
              className={`weather-sun-ambient absolute inset-0 ${
                scene.mode === 'sunny'
                  ? 'bg-gradient-to-bl from-amber-300/38 via-yellow-200/12 to-transparent'
                  : 'bg-gradient-to-bl from-amber-200/24 via-transparent to-transparent'
              }`}
            />

            {/* Pulsating solar corona & bright core in upper right sky */}
            <div
              className={`weather-sun-halo absolute -top-16 -right-14 w-72 h-72 sm:w-88 sm:h-88 rounded-full blur-2xl ${
                scene.mode === 'sunny' ? 'bg-amber-300/55' : 'bg-amber-200/38'
              }`}
            />
            <div
              className={`weather-sun-core absolute -top-6 right-2 sm:right-8 w-36 h-36 rounded-full blur-xl ${
                scene.mode === 'sunny' ? 'bg-yellow-200/65' : 'bg-yellow-100/42'
              }`}
            />

            {/* Moving diagonal sunlight beams */}
            <div
              className={`weather-sun-beam-a absolute -top-28 right-4 sm:right-16 w-28 sm:w-36 h-[165%] bg-gradient-to-b ${
                scene.mode === 'sunny'
                  ? 'from-yellow-200/60 via-amber-100/24 to-transparent'
                  : 'from-yellow-100/42 via-amber-100/14 to-transparent'
              } blur-md`}
            />
            <div
              className={`weather-sun-beam-b absolute -top-28 right-32 sm:right-52 w-20 sm:w-28 h-[165%] bg-gradient-to-b ${
                scene.mode === 'sunny'
                  ? 'from-amber-200/52 via-yellow-100/18 to-transparent'
                  : 'from-amber-100/34 via-yellow-50/10 to-transparent'
              } blur-md`}
            />
            {scene.mode === 'sunny' && (
              <>
                <div className="weather-sun-beam-c absolute -top-24 right-56 sm:right-84 w-16 sm:w-24 h-[155%] bg-gradient-to-b from-yellow-100/45 via-amber-100/12 to-transparent blur-md" />
                <div className="absolute inset-0">
                  {SUN_MOTE_KEYS.map((idx) => (
                    <span key={idx} className="weather-sun-mote" />
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {/* PARTLY CLOUDY: Subtle passing light & shadow wave across landscape */}
        {scene.mode === 'partly_cloudy' && (
          <div className="weather-partly-shadow absolute inset-y-0 -left-1/4 w-[130%] bg-gradient-to-r from-transparent via-slate-950/28 to-transparent blur-xl" />
        )}

        {/* DRIFTING CLOUDS: Multiple crisp cloud banks traversing horizontally at staggered speeds */}
        {showClouds && (
          <>
            <div className="weather-cloud-glide-a absolute top-2 left-0 w-72 sm:w-96 h-24 sm:h-28">
              <AtmosphericCloudSvg fill={cloudFillPrimary} className="w-full h-full" />
            </div>
            <div className="weather-cloud-glide-b absolute top-10 left-0 w-80 sm:w-[430px] h-28 sm:h-32">
              <AtmosphericCloudSvg fill={cloudFillSecondary} className="w-full h-full" />
            </div>
            {(scene.mode === 'cloudy' || scene.mode === 'thunderstorm') && (
              <div className="weather-cloud-glide-c absolute -top-2 left-0 w-64 sm:w-88 h-24">
                <AtmosphericCloudSvg fill={cloudFillPrimary} className="w-full h-full" />
              </div>
            )}
          </>
        )}

        {/* FOGGY / CLOUDY / RAINY MIST: Clearly visible horizontal mist/fog bands */}
        {showFog && (
          <>
            <div
              className={`weather-fog-flow-bottom absolute -bottom-4 -left-[18%] w-[136%] h-24 sm:h-28 rounded-full blur-lg ${
                scene.mode === 'foggy'
                  ? 'bg-gradient-to-r from-transparent via-slate-100/58 to-transparent'
                  : 'bg-gradient-to-r from-transparent via-slate-200/32 to-transparent'
              }`}
            />
            {(scene.mode === 'foggy' || scene.mode === 'cloudy') && (
              <div
                className={`weather-fog-flow-right absolute top-1/3 -left-[18%] w-[136%] h-24 sm:h-28 rounded-full blur-lg ${
                  scene.mode === 'foggy'
                    ? 'bg-gradient-to-r from-transparent via-emerald-50/48 to-transparent'
                    : 'bg-gradient-to-r from-transparent via-slate-200/24 to-transparent'
                }`}
              />
            )}
            {scene.mode === 'foggy' && (
              <div className="weather-fog-flow-left absolute top-4 -left-[18%] w-[136%] h-24 rounded-full blur-md bg-gradient-to-r from-transparent via-white/44 to-transparent" />
            )}
          </>
        )}

        {/* THUNDERSTORM: Dual-layer periodic sky lightning flashes */}
        {showLightning && (
          <>
            <div className="weather-lightning-overlay absolute inset-0 bg-gradient-to-b from-indigo-100/90 via-sky-100/45 to-transparent mix-blend-screen" />
            <div className="weather-lightning-flash-secondary absolute inset-0 bg-white/75 mix-blend-overlay" />
          </>
        )}

        {/* RAINY & THUNDERSTORM: Continuously falling multi-depth rain streaks */}
        {showRain && (
          <div
            className={`absolute inset-0 ${showHeavyRain ? 'weather-rain-heavy' : ''}`}
            data-testid="weather-rain-layer"
          >
            {RAIN_DROP_KEYS.map((idx) => (
              <span key={idx} className="weather-rain-drop" />
            ))}
          </div>
        )}
      </div>

      {/* =====================================================================
          Layer 3 (z-10): Foreground Greeting + Compact Today's Weather Panel
          ===================================================================== */}
      <div className="relative z-10 w-full p-5 sm:p-8 lg:p-10 flex flex-col gap-5 sm:gap-6 text-white">
        {/* Top Greeting Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#C5EF45] block mb-2">
              {h.welcomeEyebrow}
            </span>

            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.08] text-balance drop-shadow-sm">
              {farmerName} <span aria-hidden="true">🌱</span>
            </h2>

            <p className="text-sm sm:text-base text-[#F7F5EF]/90 mt-2.5 leading-relaxed max-w-xl">
              {h.subtitle}
            </p>
          </div>

          {!farmLocation && (
            <button
              type="button"
              onClick={onNavigateToMyFarm}
              className="self-start md:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-xs sm:text-sm font-extrabold shadow-[0_0_24px_rgba(197,239,69,0.4)] hover:-translate-y-0.5 transition-all cursor-pointer shrink-0"
            >
              <Wheat className="w-4 h-4" aria-hidden="true" />
              <span>{h.setupMyFarm}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Today's Weather Compact Glassmorphic Panel (Immediately Below Name) */}
        <div className="rounded-2xl bg-black/32 backdrop-blur-md border border-white/22 p-4 sm:p-5 shadow-lg">
          {loadingWeather && !weather ? (
            <div className="flex items-center gap-3 text-xs sm:text-sm text-white/90 py-1">
              <Loader2 className="w-4 h-4 animate-spin text-[#C5EF45] shrink-0" />
              <span>{h.loadingWeather}</span>
            </div>
          ) : locationUnavailable && !weather ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-[#C5EF45]" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-white">
                    {h.todaysWeather}
                  </p>
                  <p className="text-xs text-white/80">
                    {h.addLocationPrompt}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onNavigateToMyFarm}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white transition-colors cursor-pointer shrink-0"
              >
                <span>{h.addLocationBtn}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : weatherError && !weather ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-300/30 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5 text-amber-200" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-bold text-white">
                    {h.weatherUnavailable}
                  </p>
                  <p className="text-xs text-white/80">{weatherError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={refreshWeather}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white transition-colors cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{h.retry}</span>
              </button>
            </div>
          ) : weather && conditionInfo ? (
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Primary Today's Temperature, Condition & Location */}
              <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/92 shadow-md flex items-center justify-center shrink-0">
                  <WeatherConditionIcon
                    code={weather.current.weatherCode}
                    isDay={weather.current.isDay}
                    className="w-7 h-7 sm:w-8 sm:h-8"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                      {Math.round(weather.current.temperature)}°C
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${scene.accentPillClass}`}
                    >
                      {conditionInfo.label}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={onNavigateToMyFarm}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs sm:text-sm text-white/85 hover:text-[#C5EF45] transition-colors cursor-pointer max-w-full"
                    title={h.addLocationBtn}
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#C5EF45] shrink-0" aria-hidden="true" />
                    <span className="truncate">{locationDisplay}</span>
                  </button>
                </div>
              </div>

              {/* Divider on Desktop */}
              <div className="hidden lg:block w-px h-10 bg-white/20 shrink-0" aria-hidden="true" />

              {/* Humidity, Wind Speed, Chance of Rain + Forecast Trigger */}
              <div className="flex flex-wrap items-center justify-between sm:justify-start lg:justify-end gap-4 sm:gap-6">
                <div className="flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/65 font-semibold">
                      {h.humidity}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-white">
                      {weather.current.humidity}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Wind className="w-4 h-4 text-emerald-200 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/65 font-semibold">
                      {h.wind}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-white">
                      {Math.round(weather.current.windSpeed)} km/h
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <CloudRain className="w-4 h-4 text-blue-300 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-white/65 font-semibold">
                      {h.rainChance}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-white">
                      {rainChance}%
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenWeatherPage}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/12 hover:bg-white/22 border border-white/20 text-xs font-bold text-white transition-colors cursor-pointer ml-auto sm:ml-0"
                >
                  <span>{h.forecastBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C5EF45]" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};
