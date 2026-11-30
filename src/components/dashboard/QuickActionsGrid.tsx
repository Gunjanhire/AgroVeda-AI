import React from 'react';
import {
  Sprout,
  ScanSearch,
  FlaskConical,
  CloudSun,
  ArrowUpRight,
} from 'lucide-react';
import { DashboardTab } from './Sidebar';
import { useLanguage } from '../../context/LanguageContext';

interface QuickActionsGridProps {
  onSelectTab: (tab: DashboardTab) => void;
}

const ACTION_ICONS: Partial<Record<DashboardTab, React.ElementType>> = {
  'Crop Recommendation': Sprout,
  'Disease Detection': ScanSearch,
  'Soil Analysis': FlaskConical,
  'Weather Intelligence': CloudSun,
};

export const QuickActionsGrid: React.FC<QuickActionsGridProps> = ({ onSelectTab }) => {
  const { t } = useLanguage();
  const qa = t.dashboard.quickActions;

  return (
    <section aria-label={qa.title} className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
            {qa.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#5B6777] dark:text-[#D5E0D6]/80 mt-0.5">
            {qa.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {qa.items.map((item) => {
          const Icon = ACTION_ICONS[item.targetTab] || Sprout;
          return (
            <button
              key={item.targetTab}
              type="button"
              onClick={() => onSelectTab(item.targetTab)}
              className="group text-left bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 card-soft-shadow hover:border-[#315B3B]/45 dark:hover:border-[#C5EF45]/45 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315B3B]"
            >
              <div>
                <div className="w-11 h-11 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/35 flex items-center justify-center text-[#315B3B] dark:text-[#C5EF45] group-hover:bg-[#315B3B] dark:group-hover:bg-[#C5EF45] group-hover:text-[#C5EF45] dark:group-hover:text-[#153226] transition-colors mb-4">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>

                <h3 className="text-base font-bold text-[#153226] dark:text-[#F7F5EF] tracking-tight leading-snug mb-2">
                  {item.title}
                </h3>

                <p className="text-xs sm:text-sm text-[#5B6777] dark:text-[#D5E0D6]/80 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 mt-5 border-t border-[#9CAF88]/20 flex items-center justify-between text-xs font-bold text-[#315B3B] dark:text-[#C5EF45]">
                <span>{item.actionLabel}</span>
                <ArrowUpRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
