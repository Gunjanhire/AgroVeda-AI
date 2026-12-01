import React from 'react';
import {
  User,
  MapPin,
  Sprout,
  FlaskConical,
  Layers,
  CloudSun,
  ArrowUpRight,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useSoil } from '../../../context/SoilContext';
import { useWeather } from '../../../context/WeatherContext';
import { useLocationContext } from '../../../context/LocationContext';
import { DashboardTab } from '../Sidebar';

interface ConnectedFarmContextPanelProps {
  onSelectTab?: (tab: DashboardTab) => void;
  compact?: boolean;
}

export const ConnectedFarmContextPanel: React.FC<ConnectedFarmContextPanelProps> = ({
  onSelectTab,
  compact = false,
}) => {
  const { user, profile, farmDetails } = useAuth();
  const { latestSoilTest } = useSoil();
  const { weather } = useWeather();
  const { activeLocation } = useLocationContext();

  const farmerName =
    profile?.full_name?.trim() ||
    (typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : '') ||
    null;

  const farmLocation =
    farmDetails && (farmDetails.village || farmDetails.district || farmDetails.state)
      ? [farmDetails.village, farmDetails.district, farmDetails.state]
          .filter((part) => Boolean(part && part.trim()))
          .join(', ')
      : activeLocation?.displayName || null;

  const soilType = farmDetails?.soil_type?.trim() || null;

  const landAreaLabel =
    farmDetails && typeof farmDetails.land_area === 'number' && farmDetails.land_area > 0
      ? `${farmDetails.land_area} Acres`
      : null;

  const savedCrops = farmDetails?.current_crops?.trim() || null;

  const weatherSummary = weather
    ? `${Math.round(weather.current.temperature)}°C · ${Math.round(weather.current.humidity)}% Humidity`
    : null;

  const soilNutrientsSummary = latestSoilTest
    ? [
        latestSoilTest.nitrogen !== null ? `N: ${latestSoilTest.nitrogen}` : null,
        latestSoilTest.phosphorus !== null ? `P: ${latestSoilTest.phosphorus}` : null,
        latestSoilTest.potassium !== null ? `K: ${latestSoilTest.potassium}` : null,
        latestSoilTest.soil_ph !== null ? `pH: ${latestSoilTest.soil_ph}` : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : null;

  const contextItems = [
    {
      label: 'Farmer',
      value: farmerName || 'Not available',
      available: Boolean(farmerName),
      icon: User,
      actionTab: 'My Profile' as DashboardTab,
    },
    {
      label: 'Farm Location',
      value: farmLocation || 'Not available',
      available: Boolean(farmLocation),
      icon: MapPin,
      actionTab: 'My Farm' as DashboardTab,
    },
    {
      label: 'Soil Type',
      value: soilType || 'Not available',
      available: Boolean(soilType),
      icon: Layers,
      actionTab: 'My Farm' as DashboardTab,
    },
    {
      label: 'Crops & Area',
      value:
        savedCrops && landAreaLabel
          ? `${savedCrops} (${landAreaLabel})`
          : savedCrops || landAreaLabel || 'Not available',
      available: Boolean(savedCrops || landAreaLabel),
      icon: Sprout,
      actionTab: 'My Farm' as DashboardTab,
    },
    {
      label: 'Latest Soil Health',
      value: latestSoilTest
        ? soilNutrientsSummary
          ? `${soilNutrientsSummary}${latestSoilTest.health_score !== null ? ` · Score ${latestSoilTest.health_score}/100` : ''}`
          : `${latestSoilTest.sample_label} (${latestSoilTest.test_date})`
        : 'Not available',
      available: Boolean(latestSoilTest),
      icon: FlaskConical,
      actionTab: 'Soil Analysis' as DashboardTab,
    },
    {
      label: 'Live Weather',
      value: weatherSummary || 'Not available',
      available: Boolean(weatherSummary),
      icon: CloudSun,
      actionTab: 'Weather Intelligence' as DashboardTab,
    },
  ];

  return (
    <div
      className={`rounded-2xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#315B3B] dark:text-[#C5EF45]">
            Connected Farm Context
          </h3>
          <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/75 mt-0.5">
            Synced from your saved profile, farm record, soil reports, and weather data.
          </p>
        </div>

        {onSelectTab && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectTab('My Farm')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 text-[#153226] dark:text-[#F7F5EF] border border-[#9CAF88]/30 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <span>My Farm</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('Soil Analysis')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 text-[#153226] dark:text-[#F7F5EF] border border-[#9CAF88]/30 text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <span>Soil Report</span>
              <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
        {contextItems.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="p-3 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 flex items-start gap-2.5"
            >
              <div className="w-7 h-7 rounded-lg bg-[#9CAF88]/20 text-[#315B3B] dark:text-[#C5EF45] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                  {item.label}
                </div>
                <div
                  className={`text-xs font-semibold mt-0.5 break-words ${
                    item.available
                      ? 'text-[#153226] dark:text-[#F7F5EF]'
                      : 'text-[#5B6777]/80 dark:text-[#D5E0D6]/55 italic font-normal'
                  }`}
                >
                  {item.value}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
