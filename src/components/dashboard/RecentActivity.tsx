import React, { useMemo } from 'react';
import {
  History,
  FlaskConical,
  CalendarCheck,
  CloudSun,
  Wheat,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSoil } from '../../context/SoilContext';
import { useWeather } from '../../context/WeatherContext';
import { useLanguage } from '../../context/LanguageContext';
import { DashboardTab } from './Sidebar';

interface RecentActivityProps {
  onSelectTab?: (tab: DashboardTab) => void;
}

interface RealActivityItem {
  id: string;
  title: string;
  category: string;
  detail: string;
  timestampLabel: string;
  sortTime: number;
  status: string;
  icon: React.ElementType;
  targetTab: DashboardTab;
}

export const RecentActivity: React.FC<RecentActivityProps> = ({ onSelectTab }) => {
  const { farmDetails } = useAuth();
  const { soilTests, soilBookings, loadingSoilTests, loadingBookings } = useSoil();
  const { weather, insights } = useWeather();
  const { t } = useLanguage();
  const ra = t.dashboard.recentActivity;

  const activities = useMemo<RealActivityItem[]>(() => {
    const items: RealActivityItem[] = [];

    soilTests.forEach((test) => {
      const ts = new Date(test.created_at || test.test_date).getTime() || 0;
      items.push({
        id: `soil-${test.id}`,
        title: `Soil Health Report: ${test.sample_label}`,
        category: 'Soil Analysis',
        detail: test.overall_status
          ? `${test.overall_status}${test.health_score !== null ? ` · Score ${test.health_score}/100` : ''}`
          : 'Laboratory soil parameters recorded',
        timestampLabel: test.test_date,
        sortTime: ts,
        status: 'Saved',
        icon: FlaskConical,
        targetTab: 'Soil Analysis',
      });
    });

    soilBookings.forEach((booking) => {
      const ts = new Date(booking.created_at || booking.preferred_date).getTime() || 0;
      items.push({
        id: `booking-${booking.id}`,
        title: `Soil Test Booking (${booking.booking_id})`,
        category: 'Lab Booking',
        detail: `${booking.farm_location} · Preferred date ${booking.preferred_date}`,
        timestampLabel: booking.preferred_date,
        sortTime: ts,
        status: booking.status.charAt(0).toUpperCase() + booking.status.slice(1),
        icon: CalendarCheck,
        targetTab: 'Soil Analysis',
      });
    });

    if (farmDetails?.updated_at || farmDetails?.district) {
      const ts = farmDetails.updated_at ? new Date(farmDetails.updated_at).getTime() : 1;
      const dateStr = farmDetails.updated_at
        ? new Date(farmDetails.updated_at).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })
        : 'Saved';
      items.push({
        id: 'farm-profile-saved',
        title: 'Farm Profile & Crop Details Updated',
        category: 'My Farm',
        detail: `${[farmDetails.village, farmDetails.district, farmDetails.state].filter(Boolean).join(', ')} · ${farmDetails.land_area} Acres`,
        timestampLabel: dateStr,
        sortTime: ts,
        status: 'Active',
        icon: Wheat,
        targetTab: 'My Farm',
      });
    }

    if (weather && insights.length > 0) {
      const topInsight = insights[0];
      items.push({
        id: `weather-${topInsight.id}`,
        title: `Weather Advisory: ${topInsight.title}`,
        category: 'Weather Intelligence',
        detail: topInsight.summary,
        timestampLabel: 'Live',
        sortTime: Date.now(),
        status: topInsight.severity === 'warning' ? 'Attention' : 'Advisory',
        icon: CloudSun,
        targetTab: 'Weather Intelligence',
      });
    }

    return items.sort((a, b) => b.sortTime - a.sortTime).slice(0, 6);
  }, [soilTests, soilBookings, farmDetails, weather, insights]);

  const isLoading = loadingSoilTests || loadingBookings;

  return (
    <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#9CAF88]/20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#315B3B] dark:text-[#C5EF45] shrink-0">
            <History className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
              {ra.title}
            </h2>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
              {ra.subtitle}
            </p>
          </div>
        </div>

        {activities.length > 0 && (
          <span className="text-xs font-semibold text-[#5B6777] dark:text-[#9CAF88] hidden sm:inline tabular-nums">
            {activities.length}{' '}
            {activities.length > 1 ? ra.recentItemPlural : ra.recentItemSingular}
          </span>
        )}
      </div>

      {/* Loading State */}
      {isLoading && activities.length === 0 ? (
        <div className="py-10 flex items-center justify-center gap-2.5 text-xs text-[#5B6777] dark:text-[#9CAF88]">
          <RefreshCw className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45] animate-spin" />
          <span>{ra.loading}</span>
        </div>
      ) : activities.length === 0 ? (
        /* Helpful Empty State for New Accounts */
        <div className="py-10 px-4 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/35 flex items-center justify-center text-[#315B3B] dark:text-[#C5EF45] mx-auto">
            <History className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">{ra.emptyTitle}</h3>
            <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 leading-relaxed">
              {ra.emptyDesc}
            </p>
          </div>
          {onSelectTab && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onSelectTab('My Farm')}
                className="px-4 py-2 rounded-xl bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold transition-colors cursor-pointer"
              >
                {ra.setUpMyFarm}
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('Soil Analysis')}
                className="px-4 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 dark:hover:bg-[#1B3729] border border-[#9CAF88]/35 text-[#153226] dark:text-[#F7F5EF] text-xs font-bold transition-colors cursor-pointer"
              >
                {ra.addSoilTest}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[#9CAF88]/15 mt-2">
          {activities.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => onSelectTab && onSelectTab(act.targetTab)}
                className="w-full text-left py-3.5 px-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F7F5EF]/80 dark:hover:bg-[#0B1913]/70 rounded-xl transition-colors cursor-pointer group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 flex items-center justify-center text-[#315B3B] dark:text-[#C5EF45] shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF] group-hover:text-[#315B3B] dark:group-hover:text-[#C5EF45] transition-colors truncate">
                      {act.title}
                    </div>
                    <div className="text-xs text-[#5B6777] dark:text-[#9CAF88] mt-0.5 flex flex-wrap items-center gap-x-2">
                      <span className="font-semibold text-[#315B3B] dark:text-[#C5EF45]">
                        {t.dashboard.tabs[act.targetTab] || act.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="line-clamp-1">{act.detail}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 text-xs pl-12 sm:pl-0">
                  <span className="font-mono text-[11px] text-[#5B6777] dark:text-[#9CAF88] tabular-nums">
                    {act.timestampLabel}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#9CAF88]/20 text-[#153226] dark:text-[#F7F5EF] font-bold text-[11px]">
                    {act.status}
                  </span>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all hidden sm:block"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
