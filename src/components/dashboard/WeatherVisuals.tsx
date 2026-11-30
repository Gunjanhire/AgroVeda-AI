import React, { useState } from 'react';
import {
  Sun,
  Moon,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  Snowflake,
  Search,
  MapPin,
  Loader2,
  X,
} from 'lucide-react';
import { getWeatherCodeInfo } from '../../services/weatherService';
import { GeoLocationResult } from '../../types/weather';
import { useWeather } from '../../context/WeatherContext';

interface WeatherConditionIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
}

export const WeatherConditionIcon: React.FC<WeatherConditionIconProps> = ({
  code,
  isDay = true,
  className = 'w-6 h-6',
}) => {
  const { type } = getWeatherCodeInfo(code);

  switch (type) {
    case 'clear':
      return isDay ? (
        <Sun className={`${className} text-amber-500`} />
      ) : (
        <Moon className={`${className} text-indigo-400`} />
      );
    case 'partly_cloudy':
      return <CloudSun className={`${className} text-amber-500`} />;
    case 'cloudy':
      return <Cloud className={`${className} text-slate-500`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-400`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-sky-500`} />;
    case 'rain':
      return <CloudRain className={`${className} text-blue-500`} />;
    case 'heavy_rain':
      return <CloudRain className={`${className} text-blue-700`} />;
    case 'thunderstorm':
      return <CloudLightning className={`${className} text-amber-600`} />;
    case 'snow':
      return <Snowflake className={`${className} text-cyan-500`} />;
    default:
      return <CloudSun className={`${className} text-amber-500`} />;
  }
};

/**
 * Clean vector agricultural landscape + weather illustration matching AgroVeda AI palette.
 */
export const AgriWeatherIllustration: React.FC<{ weatherCode: number; isDay?: boolean }> = ({
  weatherCode,
  isDay = true,
}) => {
  const { type } = getWeatherCodeInfo(weatherCode);
  const isRainy = type === 'rain' || type === 'heavy_rain' || type === 'drizzle' || type === 'thunderstorm';
  const isCloudy = type === 'cloudy' || type === 'fog' || type === 'partly_cloudy';

  return (
    <svg
      viewBox="0 0 220 130"
      className="w-44 h-28 sm:w-52 sm:h-32 shrink-0 select-none"
      aria-hidden="true"
    >
      {/* Sky background subtle card */}
      <rect x="4" y="4" width="212" height="122" rx="18" className="fill-[#F7F5EF] dark:fill-[#0B1913]" stroke="#9CAF88" strokeOpacity="0.35" />

      {/* Sun or Moon */}
      {!isRainy && (
        <g>
          <circle
            cx="166"
            cy="36"
            r="16"
            fill={isDay ? '#F59E0B' : '#94A3B8'}
            fillOpacity={isDay ? '0.9' : '0.8'}
          />
          {isDay && (
            <circle cx="166" cy="36" r="22" fill="#F59E0B" fillOpacity="0.18" />
          )}
        </g>
      )}

      {/* Clouds when cloudy or rainy */}
      {(isCloudy || isRainy) && (
        <g>
          <path
            d="M126 48h46a11 11 0 0 0 1-22 15 15 0 0 0-29-4 12 12 0 0 0-18 11 11 11 0 0 0 0 15z"
            fill={isRainy ? '#64748B' : '#CBD5E1'}
          />
          <path
            d="M88 54h34a8 8 0 0 0 0-16 11 11 0 0 0-21-3 9 9 0 0 0-13 9 8 8 0 0 0 0 10z"
            fill="#E2E8F0"
          />
        </g>
      )}

      {/* Raindrops */}
      {isRainy && (
        <g stroke="#3B82F6" strokeWidth="2.2" strokeLinecap="round">
          <line x1="136" y1="54" x2="132" y2="66" />
          <line x1="148" y1="54" x2="144" y2="66" />
          <line x1="160" y1="54" x2="156" y2="66" />
          <line x1="102" y1="59" x2="99" y2="69" />
          <line x1="114" y1="59" x2="111" y2="69" />
        </g>
      )}

      {/* Rolling agricultural hills */}
      <path
        d="M4 96 Q58 72 116 92 T216 86 L216 126 L4 126 Z"
        fill="#9CAF88"
        fillOpacity="0.45"
      />
      <path
        d="M4 106 Q75 84 150 102 T216 96 L216 126 L4 126 Z"
        fill="#153226"
        fillOpacity="0.88"
      />

      {/* Stylized crop rows / wheat stalks */}
      <g stroke="#9CAF88" strokeWidth="2" strokeLinecap="round">
        <path d="M36 114 Q36 96 42 88" fill="none" />
        <path d="M50 115 Q50 95 55 86" fill="none" />
        <path d="M64 116 Q64 98 69 90" fill="none" />
      </g>
      <g fill="#E8412C" fillOpacity="0.85">
        <circle cx="43" cy="87" r="2.2" />
        <circle cx="56" cy="85" r="2.2" />
        <circle cx="70" cy="89" r="2.2" />
      </g>

      {/* Farm weather station mast */}
      <g>
        <line x1="184" y1="74" x2="184" y2="104" className="stroke-[#153226] dark:stroke-[#9CAF88]" strokeWidth="2.5" />
        <line x1="176" y1="80" x2="192" y2="80" className="stroke-[#153226] dark:stroke-[#9CAF88]" strokeWidth="2" />
        <circle cx="176" cy="80" r="2.5" fill="#E8412C" />
        <circle cx="192" cy="80" r="2.5" fill="#9CAF88" />
      </g>
    </svg>
  );
};

interface ManualLocationSelectorProps {
  onSelectComplete?: () => void;
  onCancel?: () => void;
  title?: string;
}

export const ManualLocationSelector: React.FC<ManualLocationSelectorProps> = ({
  onSelectComplete,
  onCancel,
  title = 'Search Village, Town, or District',
}) => {
  const { searchLocationCandidates, selectManualLocation } = useWeather();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoLocationResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (cleaned.length < 2) {
      setSearchError('Enter at least 2 characters to search.');
      return;
    }

    setSearching(true);
    setSearchError(null);
    setHasSearched(false);
    try {
      const items = await searchLocationCandidates(cleaned);
      setResults(items);
      setHasSearched(true);
    } catch (err: any) {
      setSearchError(err?.message || 'Location search failed. Please check your connection.');
    } finally {
      setSearching(false);
    }
  };

  const handlePick = async (item: GeoLocationResult) => {
    await selectManualLocation(item);
    if (onSelectComplete) onSelectComplete();
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
          <MapPin className="w-4 h-4 text-[#E8412C]" />
          <span>{title}</span>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded-lg text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] hover:bg-white dark:hover:bg-[#142B20] transition-colors cursor-pointer"
            aria-label="Close location search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#5B6777] dark:text-[#9CAF88] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter city, tehsil, or district (e.g. Ludhiana, Nashik, Indore)"
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/40 text-xs font-medium text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/70 dark:placeholder-[#9CAF88]/60 focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
          />
        </div>
        <button
          type="submit"
          disabled={searching}
          className="px-4 py-2.5 rounded-xl bg-[#153226] hover:bg-[#1E4434] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shrink-0"
        >
          {searching ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Searching...</span>
            </>
          ) : (
            <span>Find Location</span>
          )}
        </button>
      </form>

      {searchError && (
        <p className="text-xs text-red-600 dark:text-red-400 font-medium">{searchError}</p>
      )}

      {hasSearched && results.length === 0 && !searchError && (
        <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
          No matching locations found for "{query}". Try searching your nearest district headquarters.
        </p>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
          {results.map((item, idx) => (
            <button
              key={`${item.id || item.name}-${idx}`}
              type="button"
              onClick={() => handlePick(item)}
              className="p-2.5 rounded-xl bg-white dark:bg-[#142B20] hover:bg-[#9CAF88]/15 dark:hover:bg-[#1B3729] border border-[#9CAF88]/30 text-left transition-colors flex items-start justify-between gap-2 cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] truncate">{item.name}</p>
                <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] truncate">
                  {[item.admin2, item.admin1, item.country].filter(Boolean).join(', ')}
                </p>
              </div>
              <span className="text-[10px] font-mono text-[#5B6777] dark:text-[#9CAF88] shrink-0">
                {item.latitude.toFixed(2)}°, {item.longitude.toFixed(2)}°
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
