import React, { useMemo } from 'react';
import { 
  FlaskConical, 
  Wheat, 
  TrendingUp, 
  Calendar,
  Droplets,
  Sun,
} from 'lucide-react';
import { useWeather } from '../../context/WeatherContext';
import { useSoil } from '../../context/SoilContext';
import { formatWindDirection, getWeatherCodeInfo } from '../../services/weatherService';
import { analyzeSoilTest } from '../../services/soilAnalysisService';
import { WeatherConditionIcon } from './WeatherVisuals';

interface StatCardsProps {
  onOpenSoilModal: () => void;
  onOpenCropModal: () => void;
  onOpenYieldModal: () => void;
  onOpenWeatherPage?: () => void;
}

export const StatCards: React.FC<StatCardsProps> = ({
  onOpenSoilModal,
  onOpenCropModal,
  onOpenYieldModal,
  onOpenWeatherPage,
}) => {
  const { weather, loadingWeather, locationUnavailable } = useWeather();
  const { latestSoilTest, loadingSoilTests } = useSoil();

  const currentCondition = weather ? getWeatherCodeInfo(weather.current.weatherCode) : null;
  const todayForecast = weather?.daily?.[0];

  const soilAnalysis = useMemo(() => {
    if (!latestSoilTest) return null;
    return analyzeSoilTest(latestSoilTest);
  }, [latestSoilTest]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      
      {/* 1. Soil Health (Live from SoilContext) */}
      <div 
        onClick={onOpenSoilModal}
        className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow card-hover-shadow cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88]">
              Soil Health
            </span>
            <div className="w-10 h-10 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45] group-hover:bg-[#9CAF88]/30 transition-colors">
              <FlaskConical className="w-5 h-5 text-[#153226] dark:text-[#C5EF45]" />
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums tracking-tight">
              {soilAnalysis?.score !== null && soilAnalysis?.score !== undefined
                ? soilAnalysis.score
                : loadingSoilTests
                ? '...'
                : '--'}
            </span>
            <span className="text-sm font-semibold text-[#5B6777] dark:text-[#9CAF88]">/ 100</span>
            <span className="ml-auto text-xs font-bold text-[#153226] dark:text-[#C5EF45] bg-[#9CAF88]/20 px-2 py-0.5 rounded-md truncate max-w-[125px]">
              {soilAnalysis
                ? soilAnalysis.overallLabel === 'Healthy & Balanced'
                  ? 'Healthy'
                  : soilAnalysis.overallLabel === 'Moderate — Needs Targeted Care'
                  ? 'Moderate'
                  : 'Needs Care'
                : loadingSoilTests
                ? 'Loading'
                : 'No Test Yet'}
            </span>
          </div>

          <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] mt-1 leading-snug line-clamp-2">
            {soilAnalysis && latestSoilTest
              ? soilAnalysis.summaryText
              : 'Enter your laboratory soil test values to view nutrient analysis.'}
          </p>
        </div>

        <div className="pt-3 mt-3 border-t border-[#9CAF88]/20 flex items-center justify-between text-xs text-[#5B6777] dark:text-[#9CAF88]">
          <span className="flex items-center gap-1 text-[#153226] dark:text-[#F7F5EF] font-semibold">
            <Calendar className="w-3.5 h-3.5 text-[#9CAF88]" />
            <span>
              {latestSoilTest ? latestSoilTest.test_date : 'Add lab report'}
            </span>
          </span>
          <span className="text-[11px] underline group-hover:text-[#153226] dark:group-hover:text-[#C5EF45]">
            {latestSoilTest ? 'Soil Analysis →' : 'Start Test →'}
          </span>
        </div>
      </div>

      {/* 2. Current Weather (Live Open-Meteo Telemetry) */}
      <div 
        onClick={onOpenWeatherPage}
        className={`bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow card-hover-shadow flex flex-col justify-between ${
          onOpenWeatherPage ? 'cursor-pointer group' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88]">
              Current Weather
            </span>
            <div className="w-10 h-10 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45] group-hover:bg-[#9CAF88]/30 transition-colors">
              {weather ? (
                <WeatherConditionIcon
                  code={weather.current.weatherCode}
                  isDay={weather.current.isDay}
                  className="w-5 h-5"
                />
              ) : (
                <Sun className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              )}
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums tracking-tight">
              {weather
                ? `${weather.current.temperature}°C`
                : loadingWeather
                ? '...'
                : '--°C'}
            </span>
            <span className="ml-auto text-xs font-bold text-[#153226] dark:text-[#C5EF45] bg-[#9CAF88]/20 px-2 py-0.5 rounded-md truncate max-w-[125px]">
              {weather
                ? currentCondition?.label
                : loadingWeather
                ? 'Loading'
                : locationUnavailable
                ? 'Set Location'
                : 'Unavailable'}
            </span>
          </div>

          <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] mt-1 leading-snug">
            {weather
              ? `Humidity: ${weather.current.humidity}% · Wind: ${weather.current.windSpeed} km/h ${formatWindDirection(weather.current.windDirection)}`
              : loadingWeather
              ? 'Fetching live weather for your saved farm location...'
              : 'Open Weather Intelligence to select or verify farm location.'}
          </p>
        </div>

        <div className="pt-3 mt-3 border-t border-[#9CAF88]/20 flex items-center justify-between text-xs text-[#5B6777] dark:text-[#9CAF88]">
          <span className="flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5 text-[#9CAF88]" />
            <span>
              {weather && todayForecast
                ? `Rain: ${todayForecast.precipitationProbability}% (${weather.current.rain} mm)`
                : '7-day forecast'}
            </span>
          </span>
          <span className="text-[11px] underline group-hover:text-[#153226] dark:group-hover:text-[#C5EF45]">
            Weather &rarr;
          </span>
        </div>
      </div>

      {/* 3. Recommended Crop */}
      <div 
        onClick={onOpenCropModal}
        className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow card-hover-shadow cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88]">
              Top Recommended Crop
            </span>
            <div className="w-10 h-10 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45] group-hover:bg-[#9CAF88]/30 transition-colors">
              <Wheat className="w-5 h-5 text-[#153226] dark:text-[#C5EF45]" />
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
              Wheat (PBW-725)
            </span>
          </div>

          <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] mt-1 leading-snug">
            Match score: 94% · Yellow rust resistant with high market grain value.
          </p>
        </div>

        <div className="pt-3 mt-3 border-t border-[#9CAF88]/20 flex items-center justify-between text-xs text-[#5B6777] dark:text-[#9CAF88]">
          <span className="text-[#E8412C] dark:text-[#FF7B6B] font-semibold text-[11px]">
            Sow within next 5 days
          </span>
          <span className="text-[11px] underline group-hover:text-[#153226] dark:group-hover:text-[#C5EF45]">Explore &rarr;</span>
        </div>
      </div>

      {/* 4. Estimated Yield */}
      <div 
        onClick={onOpenYieldModal}
        className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow card-hover-shadow cursor-pointer group flex flex-col justify-between"
      >
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88]">
              Estimated Yield
            </span>
            <div className="w-10 h-10 rounded-xl bg-[#E8412C]/10 flex items-center justify-center text-[#E8412C] dark:text-[#FF7B6B] group-hover:bg-[#E8412C]/20 transition-colors">
              <TrendingUp className="w-5 h-5 text-[#E8412C] dark:text-[#FF7B6B]" />
            </div>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums tracking-tight">
              22.4
            </span>
            <span className="text-xs font-semibold text-[#5B6777] dark:text-[#9CAF88]">Qtl / Acre</span>
            <span className="ml-auto text-xs font-bold text-[#153226] dark:text-[#C5EF45] bg-[#9CAF88]/20 px-2 py-0.5 rounded-md">
              +18% Avg
            </span>
          </div>

          <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] mt-1 leading-snug">
            Total projected output: ~190.4 Quintals across your 8.5 acres.
          </p>
        </div>

        <div className="pt-3 mt-3 border-t border-[#9CAF88]/20 flex items-center justify-between text-xs text-[#5B6777] dark:text-[#9CAF88]">
          <span className="font-medium text-[#153226] dark:text-[#F7F5EF]">
            Est. Net: ₹4,61,000
          </span>
          <span className="text-[11px] underline group-hover:text-[#153226] dark:group-hover:text-[#C5EF45]">Projection details &rarr;</span>
        </div>
      </div>

    </div>
  );
};
