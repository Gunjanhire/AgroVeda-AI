import React, { useMemo } from 'react';
import {
  FlaskConical,
  AlertTriangle,
  ArrowRight,
  Calendar,
  PlusCircle,
  CheckCircle2,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';
import { useSoil } from '../../context/SoilContext';
import { useLanguage } from '../../context/LanguageContext';
import { analyzeSoilTest } from '../../services/soilAnalysisService';
import { getStatusBadgeStyle } from './SoilVisuals';

interface SoilHealthOverviewProps {
  onOpenSoilDetail?: () => void;
}

export const SoilHealthOverview: React.FC<SoilHealthOverviewProps> = ({ onOpenSoilDetail }) => {
  const { latestSoilTest, loadingSoilTests } = useSoil();
  const { t } = useLanguage();
  const so = t.dashboard.soilOverview;

  const analysis = useMemo(() => {
    if (!latestSoilTest) return null;
    return analyzeSoilTest(latestSoilTest);
  }, [latestSoilTest]);

  if (loadingSoilTests && !latestSoilTest) {
    return (
      <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow flex items-center justify-center gap-3 text-xs text-[#5B6777] dark:text-[#9CAF88] py-10">
        <RefreshCw className="w-5 h-5 text-[#9CAF88] animate-spin" />
        <span>{so.loading}</span>
      </div>
    );
  }

  // Empty State when no actual soil test has been saved yet (no fake/dummy measurements)
  if (!latestSoilTest || !analysis) {
    return (
      <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#9CAF88]/20 gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
              <FlaskConical className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
                {so.summaryTitle}
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                {so.noReportRecorded}
              </p>
            </div>
          </div>

          {onOpenSoilDetail && (
            <button
              type="button"
              onClick={onOpenSoilDetail}
              className="px-4 py-2 rounded-xl bg-[#E8412C] hover:bg-[#D43420] text-white text-xs font-bold flex items-center gap-1.5 transition-colors self-start sm:self-auto cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{so.enterResultsBtn}</span>
            </button>
          )}
        </div>

        <div className="p-5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
              {so.analyzeCardTitle}
            </p>
            <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 max-w-2xl leading-relaxed">
              {so.analyzeCardDesc}
            </p>
          </div>
          {onOpenSoilDetail && (
            <button
              type="button"
              onClick={onOpenSoilDetail}
              className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] hover:text-[#E8412C] dark:hover:text-[#C5EF45] bg-white dark:bg-[#142B20] px-4 py-2 rounded-xl border border-[#9CAF88]/30 whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>{so.openSoilAnalysisBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  const npkEvals = analysis.evaluations.filter((e) =>
    ['nitrogen', 'phosphorus', 'potassium'].includes(e.key)
  );
  const chemistryEvals = analysis.evaluations.filter((e) =>
    ['soil_ph', 'organic_carbon', 'electrical_conductivity'].includes(e.key)
  );
  const topRecommendation = analysis.recommendations[0];

  return (
    <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#9CAF88]/20 gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
              {so.latestAssessmentTitle}
            </h3>
            <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] flex flex-wrap items-center gap-1.5 mt-0.5">
              <Calendar className="w-3.5 h-3.5 text-[#9CAF88]" />
              <span className="font-mono">{latestSoilTest.test_date}</span>
              <span>·</span>
              <span className="font-semibold text-[#153226] dark:text-[#F7F5EF]">{latestSoilTest.sample_label}</span>
              <span>·</span>
              <span>
                {analysis.measuredCount}/{analysis.totalParameters} {so.measured}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[#9CAF88]/20 text-[#153226] dark:text-[#F7F5EF]">
            {so.score}: {analysis.score !== null ? `${analysis.score}/100` : '--'} ({analysis.overallLabel})
          </span>
          {onOpenSoilDetail && (
            <button
              type="button"
              onClick={onOpenSoilDetail}
              className="px-3.5 py-1.5 rounded-lg bg-[#153226] hover:bg-[#1E4434] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{so.fullAnalysis}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Key Soil Chemistry Cards: pH, Organic Carbon, EC */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {chemistryEvals.map((item) => {
          const style = getStatusBadgeStyle(item.status);
          return (
            <div key={item.key} className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25">
              <div className="flex items-center justify-between text-xs text-[#5B6777] dark:text-[#9CAF88] mb-1">
                <span>{item.label}</span>
                <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${style.pill}`}>
                  {item.classification}
                </span>
              </div>
              <div className="text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums">
                {item.measured ? (
                  <>
                    {item.value}{' '}
                    <span className="text-xs font-normal text-[#5B6777] dark:text-[#9CAF88]">{item.unit}</span>
                  </>
                ) : (
                  <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">{so.notMeasured}</span>
                )}
              </div>
              <p className="text-[11px] text-[#2D3748] dark:text-[#D5E0D6]/85 mt-1 line-clamp-2">{item.explanation}</p>
            </div>
          );
        })}
      </div>

      {/* Primary Macronutrients (NPK) Progress Gauges */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#153226] dark:text-[#9CAF88]">
          {so.macronutrientTitle}
        </h4>

        <div className="space-y-3">
          {npkEvals.map((item) => {
            const style = getStatusBadgeStyle(item.status);
            return (
              <div key={item.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-[#153226] dark:text-[#F7F5EF]">{item.label}</span>
                    {item.measured ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#9CAF88]" />
                    ) : (
                      <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-[#153226] dark:text-[#F7F5EF] font-bold">
                      {item.measured ? `${item.value} ${item.unit}` : so.notMeasured}
                    </span>
                    <span className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">({item.optimalRangeLabel})</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${style.pill}`}>
                      {item.classification}
                    </span>
                  </div>
                </div>

                {item.measured && item.normalizedPosition !== null ? (
                  <div className="relative h-2.5 w-full bg-[#F7F5EF] dark:bg-[#0B1913] rounded-full overflow-hidden border border-[#9CAF88]/20">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.status === 'optimal'
                          ? 'bg-[#153226] dark:bg-[#C5EF45]'
                          : item.status === 'deficient'
                          ? 'bg-[#E8412C]'
                          : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.max(6, item.normalizedPosition)}%` }}
                    />
                  </div>
                ) : (
                  <div className="h-2 w-full rounded-full border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1913]" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* General Guidance Footer Callout */}
      {topRecommendation && (
        <div className="p-4 rounded-xl bg-[#153226] dark:bg-[#0B1913] dark:border dark:border-[#9CAF88]/25 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#9CAF88]/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4 text-[#9CAF88]" />
            </div>
            <p className="text-xs text-white/90 leading-relaxed">
              <strong>{topRecommendation.title}:</strong> {topRecommendation.guidance}
            </p>
          </div>

          {onOpenSoilDetail && (
            <button
              type="button"
              onClick={onOpenSoilDetail}
              className="text-xs font-bold text-[#9CAF88] hover:text-white transition-colors whitespace-nowrap shrink-0 flex items-center gap-1 cursor-pointer"
            >
              <span>{so.viewReportHistory}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
