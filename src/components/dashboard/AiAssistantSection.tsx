import React, { useState } from 'react';
import { Bot, ArrowRight, Info, Sprout, MapPin, FlaskConical } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSoil } from '../../context/SoilContext';
import { useWeather } from '../../context/WeatherContext';
import { useLanguage } from '../../context/LanguageContext';
import { DashboardTab } from './Sidebar';

interface AiAssistantSectionProps {
  mode?: 'overview' | 'full';
  initialQuery?: string;
  onLaunchFullAssistant?: (query: string) => void;
  onSelectTab?: (tab: DashboardTab) => void;
}

export const AiAssistantSection: React.FC<AiAssistantSectionProps> = ({
  mode = 'overview',
  initialQuery = '',
  onLaunchFullAssistant,
  onSelectTab,
}) => {
  const { farmDetails } = useAuth();
  const { latestSoilTest } = useSoil();
  const { weather } = useWeather();
  const { t } = useLanguage();
  const ai = t.dashboard.aiAssistant;

  const [query, setQuery] = useState(initialQuery);
  const [submittedQuestion, setSubmittedQuestion] = useState<string | null>(
    mode === 'full' && initialQuery.trim() ? initialQuery.trim() : null
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (!cleaned) return;

    if (mode === 'overview' && onLaunchFullAssistant) {
      onLaunchFullAssistant(cleaned);
      setQuery('');
      return;
    }

    setSubmittedQuestion(cleaned);
  };

  if (mode === 'overview') {
    return (
      <section
        aria-label="AI Farming Assistant"
        className="relative overflow-hidden rounded-3xl bg-[#315B3B] text-white p-6 sm:p-8 lg:p-10 shadow-[0_20px_44px_-16px_rgba(21,50,38,0.32)] border border-[#9CAF88]/25"
      >
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#C5EF45]/10 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#C5EF45] mb-2.5">
              <Bot className="w-4 h-4" aria-hidden="true" />
              <span>{ai.badge}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
              {ai.title}
            </h2>

            <p className="text-sm sm:text-base text-[#F7F5EF]/85 mt-1.5 leading-relaxed">
              {ai.subtitle}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="w-full lg:max-w-xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ai.placeholder}
              aria-label={ai.placeholder}
              className="flex-1 px-4 py-3.5 rounded-2xl bg-white/12 border border-white/25 text-white placeholder-white/70 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C5EF45] focus:bg-white/16 transition-all"
            />

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-sm font-extrabold tracking-tight shadow-[0_0_24px_rgba(197,239,69,0.4)] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{ai.askBtn}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Companion Hero Card */}
      <div className="rounded-3xl bg-[#315B3B] text-white p-6 sm:p-8 shadow-sm border border-[#9CAF88]/25">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#C5EF45] mb-2">
          <Bot className="w-4 h-4" aria-hidden="true" />
          <span>{ai.companionBadge}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {ai.title}
        </h2>
        <p className="text-sm sm:text-base text-[#F7F5EF]/85 mt-1.5 max-w-2xl leading-relaxed">
          {ai.fullSubtitle}
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={ai.placeholder}
            aria-label={ai.placeholder}
            className="flex-1 px-4 py-3.5 rounded-2xl bg-white/12 border border-white/25 text-white placeholder-white/70 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#C5EF45] focus:bg-white/16 transition-all"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-sm font-extrabold tracking-tight shadow-[0_0_24px_rgba(197,239,69,0.4)] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{ai.askBtn}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </div>

      {/* Connected Farm Context Readout (Real Database Records Only) */}
      <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-[#315B3B] dark:text-[#C5EF45]">
          {ai.connectedContext}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25">
            <div className="flex items-center gap-1.5 font-bold text-[#153226] dark:text-[#F7F5EF] mb-1">
              <MapPin className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45]" />
              <span>{ai.farmLocationWeather}</span>
            </div>
            <p className="text-[#5B6777] dark:text-[#D5E0D6]/80">
              {farmDetails?.district && farmDetails?.state
                ? `${farmDetails.village ? `${farmDetails.village}, ` : ''}${farmDetails.district}, ${farmDetails.state}`
                : ai.notSavedInMyFarm}
              {weather ? ` · ${weather.current.temperature}°C` : ''}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25">
            <div className="flex items-center gap-1.5 font-bold text-[#153226] dark:text-[#F7F5EF] mb-1">
              <Sprout className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45]" />
              <span>{ai.savedCropsAcreage}</span>
            </div>
            <p className="text-[#5B6777] dark:text-[#D5E0D6]/80">
              {farmDetails?.current_crops
                ? `${farmDetails.current_crops} (${farmDetails.land_area || '--'} ${t.dashboard.overviewCards.acres})`
                : ai.noCropsSaved}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25">
            <div className="flex items-center gap-1.5 font-bold text-[#153226] dark:text-[#F7F5EF] mb-1">
              <FlaskConical className="w-3.5 h-3.5 text-[#315B3B] dark:text-[#C5EF45]" />
              <span>{ai.latestSoilRecord}</span>
            </div>
            <p className="text-[#5B6777] dark:text-[#D5E0D6]/80">
              {latestSoilTest
                ? `${latestSoilTest.sample_label} (${latestSoilTest.test_date}) · ${t.dashboard.soilOverview.score} ${latestSoilTest.health_score ?? '--'}/100`
                : ai.noSoilReport}
            </p>
          </div>
        </div>
      </div>

      {/* Honest AI Integration Status (Never Simulates Fake AI Responses) */}
      <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow space-y-4">
        {submittedQuestion && (
          <div className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/35">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#315B3B] dark:text-[#C5EF45] block mb-1">
              {ai.yourQuestion}
            </span>
            <p className="text-sm font-semibold text-[#153226] dark:text-[#F7F5EF]">{submittedQuestion}</p>
          </div>
        )}

        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 text-[#315B3B] dark:text-[#C5EF45] flex items-center justify-center shrink-0 mt-0.5">
            <Info className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#153226] dark:text-[#F7F5EF]">
              {ai.pendingTitle}
            </h3>
            <p className="text-xs sm:text-sm text-[#5B6777] dark:text-[#D5E0D6]/85 leading-relaxed">
              {ai.pendingDesc}
            </p>
            {onSelectTab && (
              <div className="pt-2 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectTab('Soil Analysis')}
                  className="px-4 py-2 rounded-xl bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold transition-colors cursor-pointer"
                >
                  {ai.openSoilAnalysis}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTab('Weather Intelligence')}
                  className="px-4 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] hover:bg-[#9CAF88]/20 dark:hover:bg-[#1E3B2C] border border-[#9CAF88]/35 text-[#153226] dark:text-[#F7F5EF] text-xs font-bold transition-colors cursor-pointer"
                >
                  {ai.openWeatherIntel}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
