import React, { useMemo, useState } from 'react';
import {
  Wind,
  Droplets,
  AlertCircle,
  MapPin,
  RefreshCw,
  ArrowRight,
  CloudRain,
  Thermometer,
  Wheat,
} from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatWindDirection, getWeatherCodeInfo } from '../../services/weatherService';
import { ManualLocationSelector, WeatherConditionIcon } from './WeatherVisuals';
import { getDynamicWeatherTheme } from './weatherTheme';

interface WeatherForecastCardProps {
  onOpenWeatherPage?: () => void;
  onNavigateToMyFarm?: () => void;
}

interface ChartPoint {
  key: string;
  label: string;
  subLabel: string;
  temp: number;
  tempMin?: number;
  humidity?: number;
  windSpeed: number;
  rainProb: number;
  weatherCode: number;
  isDay?: boolean;
}

/**
 * Generates a smooth cubic Catmull-Rom SVG spline through (x, y) coordinates.
 */
function buildSmoothCurvePath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

export const WeatherForecastCard: React.FC<WeatherForecastCardProps> = ({
  onOpenWeatherPage,
  onNavigateToMyFarm,
}) => {
  const {
    weather,
    insights,
    loadingWeather,
    weatherError,
    locationUnavailable,
    savedLocationLabel,
    refreshWeather,
  } = useWeather();

  const { t } = useLanguage();
  const wc = t.dashboard.weatherCard;

  const [forecastMode, setForecastMode] = useState<'hourly' | 'daily'>('hourly');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const todayForecast = weather?.daily?.[0];
  const currentCondition = weather ? getWeatherCodeInfo(weather.current.weatherCode) : null;
  const theme = getDynamicWeatherTheme(currentCondition?.type);
  const primaryInsight = insights[0];

  // Hourly slots sampled every 2 hours across the next 24h (up to 10 readable points)
  const hourlySlots = useMemo(() => {
    if (!weather?.hourly?.length) return [];
    const sampled = weather.hourly.filter((_, idx) => idx % 2 === 0).slice(0, 10);
    return sampled.length >= 4 ? sampled : weather.hourly.slice(0, 10);
  }, [weather]);

  const chartPoints = useMemo<ChartPoint[]>(() => {
    if (!weather) return [];
    if (forecastMode === 'hourly' && hourlySlots.length > 0) {
      return hourlySlots.map((h) => ({
        key: h.time,
        label: h.hourLabel,
        subLabel: `${h.humidity}% Hum`,
        temp: h.temperature,
        humidity: h.humidity,
        windSpeed: h.windSpeed,
        rainProb: h.precipitationProbability,
        weatherCode: h.weatherCode,
        isDay: h.isDay,
      }));
    }
    return weather.daily.map((d) => ({
      key: d.date,
      label: d.dayLabel,
      subLabel: d.shortDate,
      temp: d.tempMax,
      tempMin: d.tempMin,
      windSpeed: d.windSpeedMax,
      rainProb: d.precipitationProbability,
      weatherCode: d.weatherCode,
      isDay: true,
    }));
  }, [weather, forecastMode, hourlySlots]);

  const activePointIdx =
    hoveredIdx !== null && hoveredIdx < chartPoints.length ? hoveredIdx : 0;
  const activePoint = chartPoints[activePointIdx] || null;

  // Compute responsive SVG curve coordinates
  const svgWidth = 760;
  const svgHeight = 190;
  const padX = 36;
  const padTop = 34;
  const padBottom = 30;

  const { coords, curvePath, areaPath } = useMemo(() => {
    if (chartPoints.length === 0) {
      return { coords: [], curvePath: '', areaPath: '' };
    }
    const temps = chartPoints.map((p) => p.temp);
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);
    const range = Math.max(maxT - minT, 4);

    const usableW = svgWidth - padX * 2;
    const usableH = svgHeight - padTop - padBottom;

    const computed = chartPoints.map((pt, i) => {
      const x =
        chartPoints.length === 1
          ? svgWidth / 2
          : padX + (i / (chartPoints.length - 1)) * usableW;
      const ratio = (pt.temp - minT) / range;
      const y = padTop + usableH - ratio * usableH;
      return { x, y, pt };
    });

    const lineD = buildSmoothCurvePath(computed);
    const first = computed[0];
    const last = computed[computed.length - 1];
    const bottomY = svgHeight - padBottom + 12;
    const areaD = `${lineD} L ${last.x.toFixed(1)} ${bottomY} L ${first.x.toFixed(1)} ${bottomY} Z`;

    return { coords: computed, curvePath: lineD, areaPath: areaD };
  }, [chartPoints]);

  // Empty / Error states keep clear white card styling
  if (loadingWeather && !weather) {
    return (
      <div className="bg-white dark:bg-[#142B20] rounded-3xl p-8 border border-[#9CAF88]/30 card-soft-shadow flex flex-col sm:flex-row items-center justify-center gap-3 text-xs sm:text-sm text-[#5B6777] dark:text-[#9CAF88] py-12">
        <RefreshCw className="w-5 h-5 text-[#315B3B] dark:text-[#C5EF45] animate-spin" />
        <span>{wc.loading}</span>
      </div>
    );
  }

  if (locationUnavailable && !weather && !loadingWeather) {
    return (
      <div className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-5">
        <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-[#2D3748] dark:text-[#D5E0D6]">
            <p className="font-bold text-[#153226] dark:text-[#F7F5EF]">{wc.noLocationTitle}</p>
            <p className="text-[#5B6777] dark:text-[#9CAF88] mt-0.5">
              {wc.noLocationDesc}
            </p>
          </div>
          {onNavigateToMyFarm && (
            <button
              type="button"
              onClick={onNavigateToMyFarm}
              className="px-4 py-2.5 rounded-xl bg-[#315B3B] hover:bg-[#153226] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Wheat className="w-3.5 h-3.5 text-[#C5EF45]" />
              <span>{wc.goToMyFarm}</span>
            </button>
          )}
        </div>
        <ManualLocationSelector title={wc.searchLocationTitle} />
      </div>
    );
  }

  if (weatherError && !loadingWeather && !weather) {
    return (
      <div className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-4">
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5 text-red-800 dark:text-red-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
            <span>{weatherError}</span>
          </div>
          <button
            type="button"
            onClick={refreshWeather}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#142B20] border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 font-bold hover:bg-red-100 dark:hover:bg-red-900/50 shrink-0 cursor-pointer"
          >
            {wc.retry}
          </button>
        </div>
        <ManualLocationSelector title={wc.selectNearbyTitle} />
      </div>
    );
  }

  if (!weather) return null;

  return (
    <div className="relative overflow-hidden rounded-3xl text-white shadow-[0_24px_54px_-16px_rgba(21,50,38,0.34)] border border-white/20">
      {/* Dynamic Condition-Matched Background Image & Gradient */}
      <img
        src={theme.bgImage}
        alt={theme.bgAlt}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-br ${theme.gradientClass} transition-colors duration-700 pointer-events-none`}
      />

      <div className="relative z-10 p-6 sm:p-8 space-y-6">
        {/* Top Bar: Location, Live Weather Headline & Action Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-white/15">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0">
                <WeatherConditionIcon
                  code={weather.current.weatherCode}
                  isDay={weather.current.isDay}
                  className="w-8 h-8 sm:w-9 sm:h-9"
                />
              </div>

              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight tabular-nums text-white">
                    {weather.current.temperature}°C
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full border backdrop-blur-xs ${theme.badgeClass}`}
                  >
                    {currentCondition?.label}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-white/85 flex items-center gap-1.5 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#C5EF45] shrink-0" aria-hidden="true" />
                  <span>{weather.location.displayName || savedLocationLabel}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Current Telemetry Metrics + Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <div className="px-3.5 py-2 rounded-xl bg-black/22 backdrop-blur-md border border-white/15 text-xs tabular-nums">
              <span className="text-white/70 block text-[10px] uppercase font-bold tracking-wider">
                {wc.highLow}
              </span>
              <span className="font-bold text-white inline-flex items-center gap-1 mt-0.5">
                <Thermometer className="w-3.5 h-3.5 text-[#FDE047]" aria-hidden="true" />
                {todayForecast ? `${todayForecast.tempMax}° / ${todayForecast.tempMin}°C` : '--'}
              </span>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-black/22 backdrop-blur-md border border-white/15 text-xs tabular-nums">
              <span className="text-white/70 block text-[10px] uppercase font-bold tracking-wider">
                {wc.humidity}
              </span>
              <span className="font-bold text-white inline-flex items-center gap-1 mt-0.5">
                <Droplets className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                {weather.current.humidity}%
              </span>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-black/22 backdrop-blur-md border border-white/15 text-xs tabular-nums">
              <span className="text-white/70 block text-[10px] uppercase font-bold tracking-wider">
                {wc.wind}
              </span>
              <span className="font-bold text-white inline-flex items-center gap-1 mt-0.5">
                <Wind className="w-3.5 h-3.5 text-[#C5EF45]" aria-hidden="true" />
                {weather.current.windSpeed} km/h {formatWindDirection(weather.current.windDirection)}
              </span>
            </div>

            <div className="flex items-center gap-2 ml-auto sm:ml-0">
              <button
                type="button"
                onClick={refreshWeather}
                disabled={loadingWeather}
                className="p-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white transition-colors cursor-pointer disabled:opacity-60"
                title={wc.retry}
                aria-label={wc.retry}
              >
                <RefreshCw className={`w-4 h-4 ${loadingWeather ? 'animate-spin' : ''}`} />
              </button>

              {onOpenWeatherPage && (
                <button
                  type="button"
                  onClick={onOpenWeatherPage}
                  className="px-4 py-2.5 rounded-xl bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{wc.fullWeather}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Chart Header + Hourly/Daily Mode Switcher + Active Tooltip */}
        <div className="rounded-2xl bg-black/24 backdrop-blur-md border border-white/15 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
                {forecastMode === 'hourly' ? wc.hourlyTitle : wc.dailyTitle}
              </h3>
              <p className="text-xs text-white/75 mt-0.5">
                {wc.chartSubtitle}
              </p>
            </div>

            {/* Segmented Mode Toggle */}
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/30 border border-white/15 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => {
                  setForecastMode('hourly');
                  setHoveredIdx(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  forecastMode === 'hourly'
                    ? 'bg-[#C5EF45] text-[#153226] shadow-xs'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                {wc.todayHourlyBtn}
              </button>
              <button
                type="button"
                onClick={() => {
                  setForecastMode('daily');
                  setHoveredIdx(null);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  forecastMode === 'daily'
                    ? 'bg-[#C5EF45] text-[#153226] shadow-xs'
                    : 'text-white/85 hover:text-white'
                }`}
              >
                {wc.sevenDayBtn}
              </button>
            </div>
          </div>

          {/* Interactive Live Point Tooltip Banner */}
          {activePoint && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white/12 border border-white/18 text-xs">
              <div className="flex items-center gap-2.5">
                <WeatherConditionIcon
                  code={activePoint.weatherCode}
                  isDay={activePoint.isDay}
                  className="w-5 h-5"
                />
                <span className="font-bold text-white">{activePoint.label}</span>
                <span className="text-white/70">·</span>
                <span className="text-white/90">
                  {getWeatherCodeInfo(activePoint.weatherCode).label}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 tabular-nums">
                <span className="font-extrabold text-[#C5EF45] text-sm">
                  {activePoint.temp}°C
                  {activePoint.tempMin !== undefined ? ` / ${activePoint.tempMin}°C` : ''}
                </span>
                {activePoint.humidity !== undefined && (
                  <span className="text-white/85 inline-flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
                    {activePoint.humidity}%
                  </span>
                )}
                <span className="text-white/85 inline-flex items-center gap-1">
                  <Wind className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
                  {activePoint.windSpeed} km/h
                </span>
                <span className="text-white/85 inline-flex items-center gap-1">
                  <CloudRain className="w-3.5 h-3.5 text-blue-300" aria-hidden="true" />
                  {activePoint.rainProb}%
                </span>
              </div>
            </div>
          )}

          {/* Responsive Smooth Curved SVG Temperature Line Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full min-w-[540px] h-48 select-none overflow-visible"
              role="img"
              aria-label="Smooth temperature forecast curve"
            >
              <defs>
                <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={theme.areaFillTop} />
                  <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                </linearGradient>
              </defs>

              {/* Soft horizontal guide lines */}
              {[0.25, 0.6, 0.92].map((ratio) => {
                const gy = padTop + (svgHeight - padTop - padBottom) * ratio;
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    x2={svgWidth - padX}
                    y1={gy}
                    y2={gy}
                    stroke="rgba(255,255,255,0.12)"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Shaded Area under Smooth Curve */}
              {areaPath && <path d={areaPath} fill="url(#tempAreaGrad)" />}

              {/* Smooth Temperature Spline */}
              {curvePath && (
                <path
                  d={curvePath}
                  fill="none"
                  stroke={theme.lineColor}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Interactive Data Points & Temperature Labels */}
              {coords.map(({ x, y, pt }, idx) => {
                const isActive = idx === activePointIdx;
                return (
                  <g
                    key={pt.key}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                    onFocus={() => setHoveredIdx(idx)}
                    tabIndex={0}
                  >
                    {/* Invisible generous hit target */}
                    <circle cx={x} cy={y} r={18} fill="transparent" />

                    {/* Vertical highlight guide when active */}
                    {isActive && (
                      <line
                        x1={x}
                        x2={x}
                        y1={y}
                        y2={svgHeight - padBottom + 10}
                        stroke="rgba(255,255,255,0.3)"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                    )}

                    {/* Outer Halo */}
                    {isActive && (
                      <circle
                        cx={x}
                        cy={y}
                        r={9}
                        fill="rgba(255,255,255,0.22)"
                      />
                    )}

                    {/* Point Dot */}
                    <circle
                      cx={x}
                      cy={y}
                      r={isActive ? 5.5 : 4}
                      fill={isActive ? '#FFFFFF' : theme.lineColor}
                      stroke="#153226"
                      strokeWidth="1.5"
                    />

                    {/* Temperature Value Above Point */}
                    <text
                      x={x}
                      y={y - 12}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="12"
                      fontWeight={isActive ? '800' : '600'}
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                    >
                      {pt.temp}°
                    </text>

                    {/* X-Axis Time / Day Label */}
                    <text
                      x={x}
                      y={svgHeight - 6}
                      textAnchor="middle"
                      fill={isActive ? '#FFFFFF' : 'rgba(255,255,255,0.78)'}
                      fontSize="11"
                      fontWeight={isActive ? '700' : '500'}
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Bottom Forecast Strip: Hourly Cards (when Hourly active) OR 7-Day Daily Cards */}
        {forecastMode === 'hourly' && hourlySlots.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2.5">
            {hourlySlots.map((slot, idx) => (
              <button
                key={slot.time}
                type="button"
                onClick={() => setHoveredIdx(idx)}
                className={`p-3 rounded-2xl border backdrop-blur-md text-center flex flex-col items-center justify-between transition-all cursor-pointer ${
                  idx === activePointIdx
                    ? 'bg-white/22 border-white/45 shadow-md'
                    : 'bg-black/20 border-white/12 hover:bg-white/15'
                }`}
              >
                <span className="text-[11px] font-bold text-white/90">{slot.hourLabel}</span>
                <div className="my-2">
                  <WeatherConditionIcon
                    code={slot.weatherCode}
                    isDay={slot.isDay}
                    className="w-6 h-6"
                  />
                </div>
                <span className="text-sm font-extrabold text-white tabular-nums">
                  {slot.temperature}°
                </span>
                <span className="text-[10px] text-white/75 mt-1 tabular-nums">
                  {slot.humidity}% · {slot.windSpeed}km/h
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {weather.daily.map((item, idx) => {
              const info = getWeatherCodeInfo(item.weatherCode);
              const isToday = idx === 0;
              return (
                <button
                  key={item.date}
                  type="button"
                  onClick={() => setHoveredIdx(idx)}
                  className={`p-3.5 rounded-2xl border backdrop-blur-md flex flex-col items-center justify-between transition-all cursor-pointer ${
                    idx === activePointIdx || isToday
                      ? 'bg-white/22 border-white/45 shadow-md'
                      : 'bg-black/20 border-white/12 hover:bg-white/15'
                  }`}
                >
                  <div className="text-center">
                    <span
                      className={`text-xs font-bold block ${
                        isToday ? 'text-[#C5EF45]' : 'text-white'
                      }`}
                    >
                      {item.dayLabel}
                    </span>
                    <span className="text-[10px] text-white/75 block font-mono">
                      {item.shortDate}
                    </span>
                  </div>

                  <div className="my-2.5">
                    <WeatherConditionIcon code={item.weatherCode} className="w-7 h-7" />
                  </div>

                  <div className="text-center w-full">
                    <div className="text-sm font-extrabold text-white tabular-nums">
                      {item.tempMax}°{' '}
                      <span className="text-xs font-normal text-white/75">{item.tempMin}°</span>
                    </div>
                    <div className="text-[10px] text-white/80 mt-0.5 truncate" title={info.label}>
                      {info.label}
                    </div>
                    <div className="mt-2 pt-1.5 border-t border-white/15 flex items-center justify-between text-[10px] text-white/80 tabular-nums w-full">
                      <span className="inline-flex items-center gap-0.5">
                        <Droplets className="w-2.5 h-2.5 text-sky-300" aria-hidden="true" />
                        {item.precipitationProbability}%
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Wind className="w-2.5 h-2.5 text-white/70" aria-hidden="true" />
                        {item.windSpeedMax}km/h
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* General Agri-Advisory Glass Strip */}
        {primaryInsight && (
          <div className="p-4 rounded-2xl bg-black/26 backdrop-blur-md border border-white/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#C5EF45] text-[#153226] flex items-center justify-center shrink-0">
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <span className="text-xs font-bold text-[#C5EF45] block">
                  {wc.generalAdvisoryPrefix} {primaryInsight.title}
                </span>
                <p className="text-xs text-white/90 mt-0.5 leading-relaxed">
                  {primaryInsight.summary} {primaryInsight.actionTip}
                </p>
              </div>
            </div>

            {onOpenWeatherPage && (
              <button
                type="button"
                onClick={onOpenWeatherPage}
                className="text-xs font-bold text-[#153226] bg-white hover:bg-[#C5EF45] px-3.5 py-2 rounded-xl whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {wc.viewAllInsights}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
