import React, { useState } from 'react';
import {
  FlaskConical,
  CloudSun,
  Sprout,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import harvestBgImg from '../assets/images/agri_golden_harvest_1794467373121.jpg';
import cottonImg from '../assets/images/crop_cotton_bolls_1794468292864.jpg';
import { FarmerDashboardButton } from './FarmerDashboardButton';
import { useLanguage } from '../context/LanguageContext';

interface TechnologyInsightsProps {
  onOpenGetStarted: () => void;
  onOpenLogin: () => void;
}

type InsightTab = 'soil' | 'weather' | 'crop';

export const TechnologyInsights: React.FC<TechnologyInsightsProps> = ({
  onOpenGetStarted,
  onOpenLogin,
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<InsightTab>('soil');

  const tabData: Record<
    InsightTab,
    {
      label: string;
      icon: React.ElementType;
      title: string;
      summary: string;
      image: string;
      imageAlt: string;
      points: string[];
      footnote: string;
    }
  > = {
    soil: {
      ...t.technology.tabs.soil,
      icon: FlaskConical,
      image: cottonImg,
      imageAlt: 'Mature cotton bolls growing in well-nourished agricultural soil',
    },
    weather: {
      ...t.technology.tabs.weather,
      icon: CloudSun,
      image: harvestBgImg,
      imageAlt: 'Golden grain harvest beneath evening clouds across open farmland',
    },
    crop: {
      ...t.technology.tabs.crop,
      icon: Sprout,
      image: cottonImg,
      imageAlt: 'Healthy field crop stalks thriving under balanced nutrient management',
    },
  };

  const current = tabData[activeTab];
  const ActiveIcon = current.icon;

  return (
    <section
      id="technology"
      className="py-24 lg:py-28 bg-[#315B3B] dark:bg-[#10241B] border-y border-transparent dark:border-[#9CAF88]/15 text-white relative overflow-hidden transition-colors duration-200"
    >
      {/* Subtle organic radial glow */}
      <div className="absolute -top-40 -right-40 w-[520px] h-[520px] rounded-full bg-[#C5EF45]/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-[480px] h-[480px] rounded-full bg-[#153226]/70 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header + Interactive Module Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-widest uppercase text-[#C5EF45] block mb-3">
              {t.technology.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.12] text-balance">
              {t.technology.headingStart}{' '}
              <span className="font-serif italic font-normal text-[#C5EF45]">
                {t.technology.headingAccent}
              </span>
            </h2>
          </div>

          {/* Interactive Glassmorphism Tab Switcher */}
          <div
            role="tablist"
            aria-label="Smart Farming Insights modules"
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 self-start lg:self-auto"
          >
            {(Object.keys(tabData) as InsightTab[]).map((key) => {
              const tab = tabData[key];
              const Icon = tab.icon;
              const isSelected = activeTab === key;
              return (
                <button
                  key={key}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setActiveTab(key)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#C5EF45] text-[#153226] shadow-xs'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Glassmorphism Insight Showcase */}
        <div className="rounded-3xl bg-[#153226]/65 backdrop-blur-xl border border-white/15 p-6 sm:p-8 lg:p-10 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Image Frame */}
            <div className="lg:col-span-5 flex">
              <div className="group relative w-full rounded-2xl overflow-hidden border border-white/15 min-h-[280px] bg-[#0D2018]">
                <img
                  src={current.image}
                  alt={current.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#153226]/90 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs text-white/90">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <ActiveIcon className="w-4 h-4 text-[#C5EF45]" />
                    <span>{current.label}</span>
                  </span>
                  <span className="text-white/70">{t.technology.platformLabel}</span>
                </div>
              </div>
            </div>

            {/* Right Insight Breakdown */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-3">
                  {current.title}
                </h3>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed mb-6">
                  {current.summary}
                </p>

                <div className="space-y-3.5 border-y border-white/15 py-5 mb-6">
                  {current.points.map((point) => (
                    <div key={point} className="flex items-start gap-3 text-sm text-white/90">
                      <CheckCircle2 className="w-4 h-4 text-[#C5EF45] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-white/70">
                  <ShieldCheck className="w-4 h-4 text-[#9CAF88] shrink-0" />
                  <span>{current.footnote}</span>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenGetStarted}
                    className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {t.brand.quickFarmSetup}
                  </button>
                  <FarmerDashboardButton onClick={onOpenLogin} size="md" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
