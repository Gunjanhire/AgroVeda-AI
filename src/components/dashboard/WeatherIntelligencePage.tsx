import React, { useState } from 'react';
import {
  CloudSun,
  MapPin,
  RefreshCw,
  ArrowLeft,
  Droplets,
  Wind,
  CloudRain,
  Thermometer,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  CheckCircle2,
  Info,
  Sprout,
  Compass,
  Wheat,
  Search,
  RotateCcw,
} from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';
import { formatWindDirection, getWeatherCodeInfo } from '../../services/weatherService';
import { AgriculturalInsight } from '../../types/weather';
import {
  AgriWeatherIllustration,
  ManualLocationSelector,
  WeatherConditionIcon,
} from './WeatherVisuals';

interface WeatherIntelligencePageProps {
  onBackToDashboard: () => void;
  onNavigateToMyFarm: () => void;
}

export const WeatherIntelligencePage: React.FC<WeatherIntelligencePageProps> = ({
  onBackToDashboard,
  onNavigateToMyFarm,
}) => {
  const {
    weather,
    insights,
    loadingWeather,
    weatherError,
    locationUnavailable,
    locationLookupFailed,
    savedLocationLabel,
    isUsingManualLocation,
    refreshWeather,
    resetToSavedFarmLocation,
  } = useWeather();

  const [showManualSearch, setShowManualSearch] = useState(false);

  const todayForecast = weather?.daily?.[0];
  const currentCondition = weather ? getWeatherCodeInfo(weather.current.weatherCode) : null;

  const getInsightStyle = (severity: AgriculturalInsight['severity']) => {
    switch (severity) {
      case 'warning':
        return {
          container: 'bg-red-50/70 dark:bg-red-950/35 border-[#E8412C]/35',
          badge: 'bg-[#E8412C]/15 text-[#E8412C] dark:text-[#FF7B6B]',
          badgeText: 'Advisory',
          iconBg: 'bg-[#E8412C]/15 text-[#E8412C] dark:text-[#FF7B6B]',
        };
      case 'caution':
        return {
          container: 'bg-amber-50/70 dark:bg-amber-950/35 border-amber-300 dark:border-amber-700/50',
          badge: 'bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200',
          badgeText: 'Plan Ahead',
          iconBg: 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300',
        };
      case 'positive':
        return {
          container: 'bg-[#9CAF88]/15 border-[#9CAF88]/40',
          badge: 'bg-[#153226]/10 dark:bg-[#C5EF45]/15 text-[#153226] dark:text-[#C5EF45]',
          badgeText: 'Favorable',
          iconBg: 'bg-[#9CAF88]/30 text-[#153226] dark:text-[#C5EF45]',
        };
      default:
        return {
          container: 'bg-[#F7F5EF] dark:bg-[#0B1913] border-[#9CAF88]/30',
          badge: 'bg-white dark:bg-[#142B20] text-[#153226] dark:text-[#F7F5EF] border border-[#9CAF88]/30',
          badgeText: 'Insight',
          iconBg: 'bg-white dark:bg-[#142B20] text-[#153226] dark:text-[#C5EF45]',
        };
    }
  };

  const getInsightIcon = (category: AgriculturalInsight['category']) => {
    switch (category) {
      case 'rainfall':
        return CloudRain;
      case 'temperature':
        return Thermometer;
      case 'wind':
        return Wind;
      case 'activity':
        return Sprout;
      default:
        return Info;
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* 1. Module Header */}
      <div className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#153226] dark:text-[#C5EF45] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#9CAF88]" />
            <span>Open-Meteo Live Weather Telemetry</span>
            <span className="text-[#9CAF88]">·</span>
            <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">7-Day Farm Forecast</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
            Weather Intelligence
          </h2>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 text-[#153226] dark:text-[#F7F5EF] font-semibold">
              <MapPin className="w-3.5 h-3.5 text-[#E8412C]" />
              <span>
                {weather?.location.displayName ||
                  savedLocationLabel ||
                  'No Farm Location Saved Yet'}
              </span>
            </div>

            {weather && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#9CAF88]/15 text-[#153226] dark:text-[#F7F5EF] font-mono text-[11px]">
                <Compass className="w-3 h-3 text-[#153226] dark:text-[#C5EF45]" />
                {weather.location.latitude.toFixed(2)}°N, {weather.location.longitude.toFixed(2)}°E
              </span>
            )}

            {isUsingManualLocation && savedLocationLabel && (
              <button
                type="button"
                onClick={resetToSavedFarmLocation}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#0B1913] border border-[#9CAF88]/40 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] text-[#153226] dark:text-[#F7F5EF] font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 text-[#9CAF88]" />
                <span>Use Saved Farm ({savedLocationLabel})</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="px-4 py-2.5 rounded-xl border border-[#9CAF88]/30 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] text-[#153226] dark:text-[#F7F5EF] font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => setShowManualSearch((prev) => !prev)}
            className="px-4 py-2.5 rounded-xl border border-[#9CAF88]/40 bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 dark:hover:bg-[#1B3729] text-[#153226] dark:text-[#F7F5EF] font-bold text-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[#153226] dark:text-[#C5EF45]" />
            <span>{showManualSearch ? 'Hide Location Search' : 'Change Location'}</span>
          </button>

          <button
            type="button"
            onClick={refreshWeather}
            disabled={loadingWeather}
            className="px-4 py-2.5 rounded-xl bg-[#E8412C] hover:bg-[#D43420] text-white font-bold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingWeather ? 'animate-spin' : ''}`} />
            <span>{loadingWeather ? 'Updating...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Optional Manual Location Search Drawer */}
      {showManualSearch && (
        <div className="bg-white dark:bg-[#142B20] rounded-3xl p-5 sm:p-6 border border-[#9CAF88]/30 card-soft-shadow">
          <ManualLocationSelector
            title="Select Location Manually"
            onSelectComplete={() => setShowManualSearch(false)}
            onCancel={() => setShowManualSearch(false)}
          />
        </div>
      )}

      {/* 2. Unavailable Saved Location Notice */}
      {locationUnavailable && !weather && !loadingWeather && (
        <div className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                  Save Your Farm Location for Automatic Weather
                </h3>
                <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 mt-1 max-w-xl leading-relaxed">
                  We couldn't find a saved state, district, or village in your Farm Details yet. Save your location in My Farm once for automatic weather updates, or search a location below right now.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onNavigateToMyFarm}
              className="px-5 py-2.5 rounded-xl bg-[#E8412C] hover:bg-[#D43420] text-white text-xs font-bold flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <Wheat className="w-4 h-4" />
              <span>Set Farm Location in My Farm</span>
            </button>
          </div>

          <ManualLocationSelector title="Or Search Your Nearest Town / District Manually" />
        </div>
      )}

      {/* 3. API or Geocoding Error State */}
      {weatherError && !loadingWeather && (
        <div className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-red-200 dark:border-red-800 card-soft-shadow space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                  {locationLookupFailed
                    ? 'Location Lookup Unsuccessful'
                    : 'Weather Data Temporarily Unavailable'}
                </h3>
                <p className="text-xs text-red-700 dark:text-red-300 mt-1 leading-relaxed">{weatherError}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={refreshWeather}
              className="px-4 py-2.5 rounded-xl bg-[#153226] hover:bg-[#1E4434] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold flex items-center gap-2 shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Lookup</span>
            </button>
          </div>

          <ManualLocationSelector title="Select Location Manually" />
        </div>
      )}

      {/* 4. Loading Skeleton */}
      {loadingWeather && !weather && (
        <div className="bg-white dark:bg-[#142B20] rounded-3xl p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-6 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-48 bg-[#9CAF88]/20 rounded-md" />
              <div className="h-10 w-32 bg-[#9CAF88]/25 rounded-xl" />
            </div>
            <div className="h-24 w-44 bg-[#F7F5EF] dark:bg-[#0B1913] rounded-2xl" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-20 bg-[#F7F5EF] dark:bg-[#0B1913] rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="h-36 bg-[#F7F5EF] dark:bg-[#0B1913] rounded-2xl" />
            ))}
          </div>
        </div>
      )}

      {/* 5. Main Live Weather Content */}
      {weather && (
        <>
          {/* Current Weather Conditions Card */}
          <section
            aria-label="Current Weather Conditions"
            className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-6"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 flex items-center justify-center shrink-0">
                  <WeatherConditionIcon
                    code={weather.current.weatherCode}
                    isDay={weather.current.isDay}
                    className="w-9 h-9"
                  />
                </div>

                <div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-4xl sm:text-5xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums tracking-tight">
                      {weather.current.temperature}°C
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#9CAF88]/20 text-[#153226] dark:text-[#C5EF45] text-xs font-bold">
                      {currentCondition?.label}
                    </span>
                  </div>

                  <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] mt-1">
                    Feels like <strong className="text-[#153226] dark:text-[#F7F5EF]">{weather.current.apparentTemperature}°C</strong> · {currentCondition?.description}
                  </p>

                  {todayForecast && (
                    <div className="mt-2 inline-flex items-center gap-3 text-xs font-semibold text-[#153226] dark:text-[#F7F5EF]">
                      <span className="inline-flex items-center gap-1">
                        <ArrowUp className="w-3.5 h-3.5 text-[#E8412C]" />
                        Max: {todayForecast.tempMax}°C
                      </span>
                      <span className="text-[#9CAF88]">|</span>
                      <span className="inline-flex items-center gap-1">
                        <ArrowDown className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                        Min: {todayForecast.tempMin}°C
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Clean Agricultural Weather Illustration */}
              <div className="flex items-center justify-center md:justify-end">
                <AgriWeatherIllustration
                  weatherCode={weather.current.weatherCode}
                  isDay={weather.current.isDay}
                />
              </div>
            </div>

            {/* 4 Key Current Telemetry Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-[#9CAF88]/20">
              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25">
                <div className="flex items-center justify-between text-xs text-[#5B6777] dark:text-[#9CAF88] mb-1">
                  <span className="font-bold uppercase tracking-wider text-[10px]">Humidity</span>
                  <Droplets className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                </div>
                <p className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                  {weather.current.humidity}%
                </p>
                <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
                  {weather.current.humidity > 80
                    ? 'High surface moisture'
                    : weather.current.humidity < 35
                    ? 'Dry air; higher evaporation'
                    : 'Balanced relative humidity'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25">
                <div className="flex items-center justify-between text-xs text-[#5B6777] dark:text-[#9CAF88] mb-1">
                  <span className="font-bold uppercase tracking-wider text-[10px]">Wind Speed</span>
                  <Wind className="w-4 h-4 text-[#153226] dark:text-[#C5EF45]" />
                </div>
                <p className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                  {weather.current.windSpeed} <span className="text-sm font-bold">km/h</span>
                </p>
                <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
                  Direction: {formatWindDirection(weather.current.windDirection)} ({weather.current.windDirection}°)
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25">
                <div className="flex items-center justify-between text-xs text-[#5B6777] dark:text-[#9CAF88] mb-1">
                  <span className="font-bold uppercase tracking-wider text-[10px]">Rainfall</span>
                  <CloudRain className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                  {weather.current.rain} <span className="text-sm font-bold">mm</span>
                </p>
                <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
                  Today total: {todayForecast?.precipitationSum ?? weather.current.precipitation} mm ({todayForecast?.precipitationProbability ?? 0}% prob.)
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25">
                <div className="flex items-center justify-between text-xs text-[#5B6777] dark:text-[#9CAF88] mb-1">
                  <span className="font-bold uppercase tracking-wider text-[10px]">Today High / Low</span>
                  <Thermometer className="w-4 h-4 text-[#E8412C]" />
                </div>
                <p className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                  {todayForecast ? `${todayForecast.tempMax}° / ${todayForecast.tempMin}°` : `${weather.current.temperature}°C`}
                </p>
                <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
                  Updated {new Date(weather.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          </section>

          {/* 6. 7-Day Weather Forecast */}
          <section
            aria-label="7-Day Weather Forecast"
            className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#9CAF88]/20">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
                  <CloudSun className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
                    7-Day Weather Forecast
                  </h3>
                  <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                    Daily temperatures, rainfall probability, and expected precipitation for {weather.location.shortName}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88] bg-[#F7F5EF] dark:bg-[#0B1913] px-3 py-1 rounded-lg border border-[#9CAF88]/25 self-start sm:self-auto">
                7-Day Outlook
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {weather.daily.map((day, idx) => {
                const info = getWeatherCodeInfo(day.weatherCode);
                const isToday = idx === 0;
                return (
                  <div
                    key={day.date}
                    className={`p-4 rounded-2xl border flex flex-col items-center justify-between text-center transition-all ${
                      isToday
                        ? 'bg-[#F7F5EF] dark:bg-[#0B1913] border-[#9CAF88] shadow-xs'
                        : 'bg-white dark:bg-[#102219] border-[#9CAF88]/25 hover:border-[#9CAF88]/60'
                    }`}
                  >
                    <div>
                      <span
                        className={`text-xs font-extrabold block ${
                          isToday ? 'text-[#E8412C] dark:text-[#C5EF45]' : 'text-[#153226] dark:text-[#F7F5EF]'
                        }`}
                      >
                        {day.dayLabel}
                      </span>
                      <span className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] font-mono block">
                        {day.shortDate}
                      </span>
                    </div>

                    <div className="my-3">
                      <WeatherConditionIcon code={day.weatherCode} className="w-8 h-8 mx-auto" />
                    </div>

                    <div className="w-full space-y-2">
                      <div>
                        <div className="text-sm font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                          {day.tempMax}°{' '}
                          <span className="text-xs font-normal text-[#5B6777] dark:text-[#9CAF88]">{day.tempMin}°</span>
                        </div>
                        <p className="text-[10px] text-[#5B6777] dark:text-[#9CAF88] mt-0.5 line-clamp-1" title={info.label}>
                          {info.label}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#9CAF88]/20 space-y-1 text-[11px] text-[#2D3748] dark:text-[#D5E0D6]">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1 text-[#5B6777] dark:text-[#9CAF88]">
                            <Droplets className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                            <span>Chance</span>
                          </span>
                          <span className="font-bold tabular-nums">{day.precipitationProbability}%</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1 text-[#5B6777] dark:text-[#9CAF88]">
                            <CloudRain className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                            <span>Rain</span>
                          </span>
                          <span className="font-bold tabular-nums">{day.precipitationSum} mm</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 7. Agricultural Weather Insights */}
          <section
            aria-label="Agricultural Weather Insights"
            className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#9CAF88]/20">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
                  <Sprout className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
                    Agricultural Weather Insights
                  </h3>
                  <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                    Rule-based farming recommendations generated from your local forecast
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#153226] dark:text-[#F7F5EF] bg-[#F7F5EF] dark:bg-[#0B1913] px-3 py-1.5 rounded-lg border border-[#9CAF88]/30 self-start sm:self-auto">
                <Info className="w-3.5 h-3.5 text-[#E8412C]" />
                <span>General Advisory Only</span>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {insights.map((insight) => {
                const style = getInsightStyle(insight.severity);
                const CategoryIcon = getInsightIcon(insight.category);
                return (
                  <div
                    key={insight.id}
                    className={`p-5 rounded-2xl border ${style.container} flex flex-col justify-between space-y-3`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`w-9 h-9 rounded-xl ${style.iconBg} flex items-center justify-center shrink-0`}
                          >
                            <CategoryIcon className="w-4 h-4" />
                          </div>
                          <h4 className="text-sm font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                            {insight.title}
                          </h4>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 ${style.badge}`}
                        >
                          {style.badgeText}
                        </span>
                      </div>

                      <p className="text-xs font-medium text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">
                        {insight.summary}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#9CAF88]/20 flex items-start gap-2 text-xs text-[#153226] dark:text-[#F7F5EF]">
                      <CheckCircle2 className="w-4 h-4 text-[#153226] dark:text-[#C5EF45] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">
                        <strong>Recommended Action:</strong> {insight.actionTip}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Mandatory Official Warning Disclaimer */}
            <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 flex items-start gap-3 text-xs text-[#5B6777] dark:text-[#D5E0D6]/85">
              <AlertTriangle className="w-4 h-4 text-[#E8412C] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-[#153226] dark:text-[#F7F5EF]">Disclaimer:</strong> These agricultural insights are{' '}
                <strong>general farming advisories</strong> automatically generated from Open-Meteo weather data. They are <strong>not official weather warnings</strong>. Always follow official alerts from the India Meteorological Department (IMD) and local agricultural authorities during severe weather events.
              </p>
            </div>
          </section>
        </>
      )}
    </div>
  );
};
