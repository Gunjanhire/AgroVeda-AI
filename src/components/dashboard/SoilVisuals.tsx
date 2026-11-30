import React from 'react';
import { ParameterEvaluation, SoilTestRecord } from '../../types/soil';
import { analyzeSoilTest } from '../../services/soilAnalysisService';
import { ArrowDown, ArrowUp, Minus, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';

/**
 * Custom Agricultural Soil Horizon & Laboratory Flask Vector Illustration
 */
export const SoilLabIllustration: React.FC = () => {
  return (
    <svg
      viewBox="0 0 220 130"
      className="w-44 h-28 sm:w-52 sm:h-32 shrink-0 select-none"
      aria-hidden="true"
    >
      <rect x="4" y="4" width="212" height="122" rx="18" className="fill-[#F7F5EF] dark:fill-[#0B1913]" stroke="#9CAF88" strokeOpacity="0.35" />

      {/* Soil horizons cutaway */}
      <path d="M16 94 Q68 88 124 94 T204 92 L204 114 Q204 118 200 118 L20 118 Q16 118 16 114 Z" fill="#153226" fillOpacity="0.88" />
      <path d="M16 82 Q70 76 128 82 T204 80 L204 94 Q124 98 16 94 Z" fill="#6B4F3B" fillOpacity="0.78" />
      <path d="M16 74 Q74 68 134 74 T204 72 L204 82 Q124 85 16 82 Z" fill="#9CAF88" fillOpacity="0.55" />

      {/* Sprout growing from topsoil */}
      <path d="M58 74 L58 46" stroke="#153226" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M58 58 Q40 50 42 36 Q56 38 58 54" fill="#9CAF88" />
      <path d="M58 52 Q76 42 75 28 Q60 32 58 48" fill="#153226" fillOpacity="0.85" />
      {/* Roots extending into soil layers */}
      <path d="M58 74 Q50 86 44 96 M58 74 Q64 88 70 98 M58 74 L58 104" stroke="#F7F5EF" strokeWidth="1.5" strokeOpacity="0.7" fill="none" strokeLinecap="round" />

      {/* Laboratory soil testing beaker / flask */}
      <g transform="translate(132, 22)">
        <path
          d="M18 4 L34 4 L34 18 L48 44 Q50 48 45 48 L7 48 Q2 48 4 44 L18 18 Z"
          fill="#FFFFFF"
          stroke="#153226"
          strokeWidth="2"
        />
        <path
          d="M11 32 L41 32 L46 43 Q47 46 43 46 L9 46 Q5 46 6 43 Z"
          fill="#9CAF88"
          fillOpacity="0.65"
        />
        <circle cx="22" cy="39" r="2.2" fill="#E8412C" />
        <circle cx="31" cy="41" r="1.8" fill="#153226" />
        <line x1="15" y1="4" x2="37" y2="4" stroke="#153226" strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
};

/**
 * Radial SVG Soil Health Score Gauge
 */
export const SoilScoreGauge: React.FC<{
  score: number | null;
  measuredCount: number;
  totalParameters: number;
  overallLabel: string;
}> = ({ score, measuredCount, totalParameters, overallLabel }) => {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const pct = score !== null ? Math.max(0, Math.min(100, score)) : 0;
  const dashOffset = circumference - (pct / 100) * circumference;

  const strokeClass =
    score === null
      ? 'stroke-slate-300 dark:stroke-slate-700'
      : score >= 80
      ? 'stroke-[#153226] dark:stroke-[#C5EF45]'
      : score >= 60
      ? 'stroke-[#9CAF88]'
      : 'stroke-[#E8412C]';

  return (
    <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            className="stroke-[#E2E8F0] dark:stroke-[#1E3B2C]"
            strokeWidth="10"
          />
          {score !== null && (
            <circle
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className={`transition-all duration-700 ${strokeClass}`}
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums leading-none">
            {score !== null ? score : '--'}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] mt-1">
            {score !== null ? 'of 100' : 'No Score'}
          </span>
        </div>
      </div>

      <span
        className={`mt-2 px-3 py-1 rounded-full text-[11px] font-bold text-center ${
          score === null
            ? 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            : score >= 80
            ? 'bg-[#9CAF88]/30 text-[#153226] dark:text-[#C5EF45]'
            : score >= 60
            ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200'
            : 'bg-[#E8412C]/15 text-[#E8412C] dark:text-[#FF7B6B]'
        }`}
      >
        {overallLabel}
      </span>
      <span className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] mt-1.5">
        {measuredCount} of {totalParameters} parameters measured
      </span>
    </div>
  );
};

/**
 * Helper badge styling by ParameterStatus
 */
export function getStatusBadgeStyle(status: ParameterEvaluation['status']) {
  switch (status) {
    case 'optimal':
      return {
        pill: 'bg-[#9CAF88]/25 text-[#153226] dark:text-[#C5EF45]',
        marker: 'bg-[#153226] dark:bg-[#C5EF45] ring-2 ring-white dark:ring-[#0B1913]',
        border: 'border-[#9CAF88]/35',
      };
    case 'deficient':
    case 'acidic':
    case 'alkaline':
    case 'saline':
      return {
        pill: 'bg-[#E8412C]/15 text-[#E8412C] dark:text-[#FF7B6B]',
        marker: 'bg-[#E8412C] ring-2 ring-white dark:ring-[#0B1913]',
        border: 'border-[#E8412C]/35',
      };
    case 'excess':
    case 'dry':
    case 'wet':
      return {
        pill: 'bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200',
        marker: 'bg-amber-600 dark:bg-amber-400 ring-2 ring-white dark:ring-[#0B1913]',
        border: 'border-amber-300 dark:border-amber-700/60',
      };
    case 'missing':
    default:
      return {
        pill: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700',
        marker: 'bg-slate-400',
        border: 'border-slate-200 dark:border-slate-700',
      };
  }
}

/**
 * Horizontal target-range indicator chart for every soil parameter,
 * clearly distinguishing measured lab values from unmeasured/missing fields.
 */
export const ParameterRangeBarList: React.FC<{ evaluations: ParameterEvaluation[] }> = ({
  evaluations,
}) => {
  return (
    <div className="space-y-3.5">
      {evaluations.map((item) => {
        const style = getStatusBadgeStyle(item.status);
        const bandWidth = Math.max(4, item.optimalBandEnd - item.optimalBandStart);

        return (
          <div
            key={item.key}
            className={`p-4 rounded-2xl border bg-[#F7F5EF]/70 dark:bg-[#0B1913] transition-all ${style.border}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-[#153226] dark:text-[#F7F5EF]">{item.label}</span>
                {item.measured ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-[10px] font-bold text-[#153226] dark:text-[#F7F5EF]">
                    <CheckCircle2 className="w-3 h-3 text-[#9CAF88]" />
                    <span>Measured</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                    <HelpCircle className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                    <span>Not Measured</span>
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                  {item.measured ? `${item.value} ${item.unit}` : '—'}
                </span>
                <span className="text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                  (Ref: {item.optimalRangeLabel})
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${style.pill}`}>
                  {item.classification}
                </span>
              </div>
            </div>

            {/* Range Gauge Track */}
            {item.measured && item.normalizedPosition !== null ? (
              <div className="relative h-3 w-full bg-white dark:bg-[#142B20] rounded-full border border-[#9CAF88]/25 overflow-visible my-2">
                {/* Optimal Reference Zone */}
                <div
                  className="absolute top-0 bottom-0 bg-[#9CAF88]/45 rounded-full"
                  style={{
                    left: `${item.optimalBandStart}%`,
                    width: `${bandWidth}%`,
                  }}
                  title={`Optimal Range: ${item.optimalRangeLabel}`}
                />
                {/* Measured Value Pin */}
                <div
                  className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full shadow-xs ${style.marker}`}
                  style={{ left: `${item.normalizedPosition}%` }}
                  title={`Measured: ${item.value} ${item.unit}`}
                />
              </div>
            ) : (
              <div className="h-2.5 w-full rounded-full border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#142B20] my-2" />
            )}

            <p className="text-[11px] text-[#5B6777] dark:text-[#D5E0D6]/80 leading-relaxed">{item.explanation}</p>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Visual Comparison Chart between two saved soil test reports (Current vs Previous)
 */
export const SoilComparisonChart: React.FC<{
  primaryTest: SoilTestRecord;
  comparisonTest: SoilTestRecord;
}> = ({ primaryTest, comparisonTest }) => {
  const primaryAnalysis = analyzeSoilTest(primaryTest);
  const compAnalysis = analyzeSoilTest(comparisonTest);

  const metrics = primaryAnalysis.evaluations.map((evalA) => {
    const evalB = compAnalysis.evaluations.find((e) => e.key === evalA.key);
    const valA = evalA.value;
    const valB = evalB?.value ?? null;
    const delta =
      valA !== null && valB !== null ? Math.round((valA - valB) * 100) / 100 : null;

    return {
      key: evalA.key,
      label: evalA.label,
      shortLabel: evalA.shortLabel,
      unit: evalA.unit,
      valA,
      valB,
      pctA: evalA.normalizedPosition,
      pctB: evalB?.normalizedPosition ?? null,
      delta,
      statusA: evalA.classification,
      statusB: evalB?.classification ?? 'Not Measured',
    };
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#153226] dark:text-[#F7F5EF]">
            <span className="w-3 h-3 rounded-sm bg-[#153226] dark:bg-[#C5EF45]" />
            <span>
              Selected ({primaryTest.test_date} · {primaryTest.sample_label})
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#5B6777] dark:text-[#9CAF88]">
            <span className="w-3 h-3 rounded-sm bg-[#9CAF88]" />
            <span>
              Comparison ({comparisonTest.test_date} · {comparisonTest.sample_label})
            </span>
          </span>
        </div>
      </div>

      {/* Grouped Horizontal Comparison Bars + Delta Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {metrics.map((m) => (
          <div
            key={m.key}
            className="p-3.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-2"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#153226] dark:text-[#F7F5EF]">{m.label}</span>
              {m.delta !== null ? (
                <span
                  className={`inline-flex items-center gap-1 font-mono font-bold text-[11px] px-2 py-0.5 rounded-md ${
                    m.delta > 0
                      ? 'bg-[#9CAF88]/25 text-[#153226] dark:text-[#C5EF45]'
                      : m.delta < 0
                      ? 'bg-[#E8412C]/15 text-[#E8412C] dark:text-[#FF7B6B]'
                      : 'bg-white dark:bg-[#142B20] text-[#5B6777] dark:text-[#9CAF88]'
                  }`}
                >
                  {m.delta > 0 ? (
                    <ArrowUp className="w-3 h-3" />
                  ) : m.delta < 0 ? (
                    <ArrowDown className="w-3 h-3" />
                  ) : (
                    <Minus className="w-3 h-3" />
                  )}
                  <span>
                    {m.delta > 0 ? `+${m.delta}` : m.delta} {m.unit}
                  </span>
                </span>
              ) : (
                <span className="text-[10px] text-[#5B6777] dark:text-[#9CAF88] bg-white dark:bg-[#142B20] px-2 py-0.5 rounded-md">
                  Cannot compare (missing)
                </span>
              )}
            </div>

            {/* Selected Test Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#153226] dark:text-[#F7F5EF] font-semibold">Selected</span>
                <span className="font-mono font-bold text-[#153226] dark:text-[#F7F5EF]">
                  {m.valA !== null ? `${m.valA} ${m.unit}` : 'Not Measured'}
                </span>
              </div>
              <div className="h-2 w-full bg-white dark:bg-[#142B20] rounded-full overflow-hidden border border-[#9CAF88]/20">
                <div
                  className="h-full bg-[#153226] dark:bg-[#C5EF45] rounded-full transition-all duration-500"
                  style={{ width: `${m.pctA ?? 0}%` }}
                />
              </div>
            </div>

            {/* Comparison Test Bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#5B6777] dark:text-[#9CAF88]">Previous</span>
                <span className="font-mono font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                  {m.valB !== null ? `${m.valB} ${m.unit}` : 'Not Measured'}
                </span>
              </div>
              <div className="h-2 w-full bg-white dark:bg-[#142B20] rounded-full overflow-hidden border border-[#9CAF88]/20">
                <div
                  className="h-full bg-[#9CAF88] rounded-full transition-all duration-500"
                  style={{ width: `${m.pctB ?? 0}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
