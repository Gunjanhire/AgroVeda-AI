import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlaskConical,
  ArrowLeft,
  Save,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Calendar,
  FileText,
  Trash2,
  GitCompare,
  Sparkles,
  Info,
  X,
  RefreshCw,
  PlusCircle,
  CalendarCheck,
} from 'lucide-react';
import { useSoil } from '../../context/SoilContext';
import { analyzeSoilTest } from '../../services/soilAnalysisService';
import { SoilRecommendation, SoilTestInput, SoilTestRecord } from '../../types/soil';
import {
  ParameterRangeBarList,
  SoilComparisonChart,
  SoilLabIllustration,
  SoilScoreGauge,
} from './SoilVisuals';
import { SoilTestBookingSection } from './SoilTestBookingSection';

interface SoilHealthAnalysisPageProps {
  onBackToDashboard: () => void;
}

interface FormStringState {
  test_date: string;
  sample_label: string;
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  soil_ph: string;
  organic_carbon: string;
  electrical_conductivity: string;
  soil_moisture: string;
  notes: string;
}

const getTodayDate = () => new Date().toISOString().split('T')[0];

const EMPTY_FORM: FormStringState = {
  test_date: getTodayDate(),
  sample_label: '',
  nitrogen: '',
  phosphorus: '',
  potassium: '',
  soil_ph: '',
  organic_carbon: '',
  electrical_conductivity: '',
  soil_moisture: '',
  notes: '',
};

export const SoilHealthAnalysisPage: React.FC<SoilHealthAnalysisPageProps> = ({
  onBackToDashboard,
}) => {
  const {
    soilTests,
    latestSoilTest,
    loadingSoilTests,
    savingSoilTest,
    soilError,
    refreshSoilTests,
    saveSoilTest,
    deleteSoilTest,
    soilBookings,
  } = useSoil();

  const [analysisMode, setAnalysisMode] = useState<'manual' | 'booking'>('manual');
  const [form, setForm] = useState<FormStringState>(EMPTY_FORM);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Selected report for detailed viewing (null means preview or latest)
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [previewInput, setPreviewInput] = useState<SoilTestInput | null>(null);
  const [compareId, setCompareId] = useState<string>('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState<boolean>(true);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Auto-select latest report if none selected
  useEffect(() => {
    if (!selectedReportId && latestSoilTest && !previewInput) {
      setSelectedReportId(latestSoilTest.id);
    }
  }, [latestSoilTest, selectedReportId, previewInput]);

  // Default comparison report to the second-most-recent report when available
  useEffect(() => {
    if (soilTests.length >= 2) {
      const currentActiveId = selectedReportId || soilTests[0].id;
      const candidate = soilTests.find((t) => t.id !== currentActiveId);
      if (candidate && (!compareId || compareId === currentActiveId)) {
        setCompareId(candidate.id);
      }
    } else {
      setCompareId('');
    }
  }, [soilTests, selectedReportId, compareId]);

  const activeRecord: SoilTestRecord | null = useMemo(() => {
    if (selectedReportId) {
      return soilTests.find((t) => t.id === selectedReportId) || latestSoilTest;
    }
    return latestSoilTest;
  }, [selectedReportId, soilTests, latestSoilTest]);

  const activeInputForAnalysis: SoilTestInput | null = useMemo(() => {
    if (previewInput) return previewInput;
    if (activeRecord) return activeRecord;
    return null;
  }, [previewInput, activeRecord]);

  const analysis = useMemo(() => {
    if (!activeInputForAnalysis) return null;
    return analyzeSoilTest(activeInputForAnalysis);
  }, [activeInputForAnalysis]);

  const comparisonRecord = useMemo(() => {
    if (!compareId || !activeRecord) return null;
    return soilTests.find((t) => t.id === compareId && t.id !== activeRecord.id) || null;
  }, [compareId, soilTests, activeRecord]);

  const parseOptionalNumber = (raw: string): number | null => {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const num = Number(trimmed);
    return Number.isFinite(num) ? num : NaN;
  };

  const validateAndBuildInput = (): SoilTestInput | null => {
    const errors: Record<string, string> = {};

    if (!form.test_date) {
      errors.test_date = 'Please select the soil test date.';
    }

    const n = parseOptionalNumber(form.nitrogen);
    const p = parseOptionalNumber(form.phosphorus);
    const k = parseOptionalNumber(form.potassium);
    const ph = parseOptionalNumber(form.soil_ph);
    const oc = parseOptionalNumber(form.organic_carbon);
    const ec = parseOptionalNumber(form.electrical_conductivity);
    const moisture = parseOptionalNumber(form.soil_moisture);

    const checkRange = (
      val: number | null,
      key: string,
      label: string,
      min: number,
      max: number
    ) => {
      if (val !== null) {
        if (Number.isNaN(val)) {
          errors[key] = `${label} must be a valid number.`;
        } else if (val < min || val > max) {
          errors[key] = `${label} must be between ${min} and ${max}.`;
        }
      }
    };

    checkRange(n, 'nitrogen', 'Nitrogen (N)', 0, 2500);
    checkRange(p, 'phosphorus', 'Phosphorus (P)', 0, 500);
    checkRange(k, 'potassium', 'Potassium (K)', 0, 2500);
    checkRange(ph, 'soil_ph', 'Soil pH', 0, 14);
    checkRange(oc, 'organic_carbon', 'Organic Carbon', 0, 10);
    checkRange(ec, 'electrical_conductivity', 'Electrical Conductivity (EC)', 0, 30);
    checkRange(moisture, 'soil_moisture', 'Soil Moisture', 0, 100);

    const hasAtLeastOneMeasured = [n, p, k, ph, oc, ec, moisture].some(
      (v) => v !== null && !Number.isNaN(v)
    );

    if (!hasAtLeastOneMeasured) {
      errors._general = 'Please enter at least one measured parameter from your soil lab report.';
    }

    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) return null;

    return {
      test_date: form.test_date,
      sample_label: form.sample_label.trim() || 'Main Field Sample',
      nitrogen: n,
      phosphorus: p,
      potassium: k,
      soil_ph: ph,
      organic_carbon: oc,
      electrical_conductivity: ec,
      soil_moisture: moisture,
      notes: form.notes.trim(),
    };
  };

  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setSuccessToast(null);
    }, 3500);
  };

  const handleAnalyzeAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const input = validateAndBuildInput();
    if (!input) return;

    const result = await saveSoilTest(input);
    if (result.error) {
      setSubmitError(result.error.message || 'Unable to save your soil test report.');
      return;
    }

    setPreviewInput(null);
    if (result.data) {
      setSelectedReportId(result.data.id);
    }
    setForm({ ...EMPTY_FORM, test_date: getTodayDate() });
    triggerToast('Soil test analyzed and saved successfully!');
  };

  const handlePreviewOnly = () => {
    setSubmitError(null);
    const input = validateAndBuildInput();
    if (!input) return;
    setSelectedReportId(null);
    setPreviewInput(input);
    triggerToast('Preview analysis generated (not saved yet).');
  };

  const handleDeleteReport = async (id: string) => {
    const res = await deleteSoilTest(id);
    setConfirmDeleteId(null);
    if (res.error) {
      setSubmitError(res.error.message);
      return;
    }
    if (selectedReportId === id) {
      setSelectedReportId(null);
    }
    triggerToast('Soil test report deleted.');
  };

  const getPriorityBadge = (priority: SoilRecommendation['priority']) => {
    switch (priority) {
      case 'attention':
        return {
          container: 'bg-red-50/60 dark:bg-red-950/35 border-[#E8412C]/30 dark:border-[#E8412C]/45',
          badge: 'bg-[#E8412C]/15 dark:bg-[#E8412C]/25 text-[#E8412C] dark:text-[#FF8A7A]',
          label: 'Needs Attention',
        };
      case 'moderate':
        return {
          container: 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700/50',
          badge: 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200',
          label: 'Monitor',
        };
      case 'maintain':
      default:
        return {
          container: 'bg-[#9CAF88]/15 dark:bg-[#0B1913] border-[#9CAF88]/40',
          badge: 'bg-[#9CAF88]/30 dark:bg-[#9CAF88]/20 text-[#153226] dark:text-[#C5EF45]',
          label: 'Maintain',
        };
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* Success Toast */}
      {successToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 bg-white dark:bg-[#142B20] border border-emerald-400 dark:border-emerald-700 rounded-2xl shadow-xl card-soft-shadow animate-in slide-in-from-top-4 fade-in duration-300"
        >
          <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] pr-2">{successToast}</p>
          <button
            type="button"
            onClick={() => setSuccessToast(null)}
            className="p-1 text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] rounded-lg cursor-pointer"
            aria-label="Close notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Module Header */}
      <div className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#153226] dark:text-[#C5EF45] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#9CAF88]" />
            <span>Agronomic Laboratory Diagnostics</span>
            <span className="text-[#9CAF88]">·</span>
            <span className="text-[#5B6777] dark:text-[#9CAF88] font-normal">ICAR Reference Benchmarks</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
            Soil Health Analysis
          </h2>
          <p className="text-xs sm:text-sm text-[#5B6777] dark:text-[#D5E0D6]/80 mt-1.5 max-w-2xl leading-relaxed">
            Enter measurements from your soil testing laboratory card to evaluate nutrient balance, acidity, salinity, and track improvements across seasons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="px-4 py-2.5 rounded-xl border border-[#9CAF88]/30 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] text-[#153226] dark:text-[#F7F5EF] font-semibold text-xs transition-colors flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAnalysisMode('manual');
              setShowForm((prev) => (analysisMode === 'manual' ? !prev : true));
            }}
            className="px-4 py-2.5 rounded-xl bg-[#E8412C] hover:bg-[#D43420] text-white font-bold text-xs shadow-xs transition-all flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{analysisMode === 'manual' && showForm ? 'Hide Soil Test Form' : 'New Soil Lab Entry'}</span>
          </button>
        </div>
      </div>

      {/* Soil Analysis Mode Selector: Two Clear Options */}
      <section aria-label="Soil Analysis Options" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Option A: I Know My Soil Details */}
        <div
          onClick={() => {
            setAnalysisMode('manual');
            setShowForm(true);
          }}
          className={`p-5 sm:p-6 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
            analysisMode === 'manual'
              ? 'bg-white dark:bg-[#142B20] border-[#153226] dark:border-[#C5EF45] shadow-md ring-2 ring-[#9CAF88]/40'
              : 'bg-white/80 dark:bg-[#142B20]/70 border-[#9CAF88]/30 hover:border-[#9CAF88]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  analysisMode === 'manual'
                    ? 'bg-[#153226] dark:bg-[#C5EF45] text-white dark:text-[#153226]'
                    : 'bg-[#9CAF88]/20 text-[#153226] dark:text-[#C5EF45]'
                }`}
              >
                <FlaskConical className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block">
                  Option A · Enter Lab Report
                </span>
                <h3 className="text-base font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                  I Know My Soil Details
                </h3>
                <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 mt-1 leading-relaxed">
                  Already have a soil health card? Enter your NPK, pH, Organic Carbon, and EC values to analyze nutrient balance.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#9CAF88]/20">
            <span className="text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
              {soilTests.length} {soilTests.length === 1 ? 'saved report' : 'saved reports'}
            </span>
            <span
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                analysisMode === 'manual'
                  ? 'bg-[#153226] dark:bg-[#C5EF45] text-white dark:text-[#153226]'
                  : 'bg-[#F7F5EF] dark:bg-[#0B1913] text-[#153226] dark:text-[#F7F5EF] border border-[#9CAF88]/30'
              }`}
            >
              {analysisMode === 'manual' ? 'Active: Enter Details' : 'Enter Soil Details'}
            </span>
          </div>
        </div>

        {/* Option B: I Don't Know My Soil Details */}
        <div
          onClick={() => setAnalysisMode('booking')}
          className={`p-5 sm:p-6 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between gap-4 ${
            analysisMode === 'booking'
              ? 'bg-white dark:bg-[#142B20] border-[#153226] dark:border-[#C5EF45] shadow-md ring-2 ring-[#9CAF88]/40'
              : 'bg-white/80 dark:bg-[#142B20]/70 border-[#9CAF88]/30 hover:border-[#9CAF88]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  analysisMode === 'booking'
                    ? 'bg-[#E8412C] text-white'
                    : 'bg-[#E8412C]/10 dark:bg-[#E8412C]/20 text-[#E8412C] dark:text-[#FF7B6B]'
                }`}
              >
                <CalendarCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88] block">
                  Option B · Laboratory Testing Request
                </span>
                <h3 className="text-base font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                  I Don't Know My Soil Details
                </h3>
                <p className="text-xs text-[#5B6777] dark:text-[#D5E0D6]/80 mt-1 leading-relaxed">
                  No soil test report yet? Request a laboratory soil test appointment and track your booking status here.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#9CAF88]/20">
            <span className="text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
              {soilBookings.length > 0
                ? `${soilBookings.length} booking ${soilBookings.length === 1 ? 'request' : 'requests'}`
                : 'Request lab testing'}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setAnalysisMode('booking');
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                analysisMode === 'booking'
                  ? 'bg-[#E8412C] text-white'
                  : 'bg-[#E8412C] hover:bg-[#D43420] text-white'
              }`}
            >
              Book Soil Test
            </button>
          </div>
        </div>
      </section>

      {/* Database Error Notice if any */}
      {soilError && analysisMode === 'manual' && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 flex items-center justify-between gap-3 text-xs text-red-800 dark:text-red-200">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
            <span>{soilError}</span>
          </div>
          <button
            type="button"
            onClick={refreshSoilTests}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#142B20] border border-red-200 dark:border-red-700 font-bold hover:bg-red-100 dark:hover:bg-red-900/40 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Option B View: Soil Test Booking Request & Appointment Status */}
      {analysisMode === 'booking' && <SoilTestBookingSection />}

      {/* Option A View: Soil Laboratory Input Form + Analysis + History */}
      {analysisMode === 'manual' && (
        <>
          {/* 2. Soil Laboratory Input Form */}
          {showForm && (
        <section
          aria-label="Soil Laboratory Test Input Form"
          className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#9CAF88]/20">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
                <FlaskConical className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                  Enter Soil Laboratory Test Results
                </h3>
                <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                  Enter only actual measured values from your lab report. Leave any untested parameter blank.
                </p>
              </div>
            </div>
          </div>

          {validationErrors._general && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-200">
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
              <span>{validationErrors._general}</span>
            </div>
          )}

          {submitError && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 flex items-center gap-2 text-xs font-semibold text-red-700 dark:text-red-200">
              <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <form onSubmit={handleAnalyzeAndSave} className="space-y-5">
            {/* Metadata row: Date & Sample Label */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Lab Test Date *
                </label>
                <input
                  type="date"
                  max={getTodayDate()}
                  value={form.test_date}
                  onChange={(e) => setForm({ ...form, test_date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                />
                {validationErrors.test_date && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-1">{validationErrors.test_date}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1.5">
                  Plot / Sample Label
                </label>
                <input
                  type="text"
                  value={form.sample_label}
                  onChange={(e) => setForm({ ...form, sample_label: e.target.value })}
                  placeholder="e.g. North Canal Plot, Block A"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/60 dark:placeholder-[#9CAF88]/55 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                />
              </div>
            </div>

            {/* 7 Soil Measurement Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Nitrogen */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1">
                  Nitrogen (N)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={form.nitrogen}
                    onChange={(e) => setForm({ ...form, nitrogen: e.target.value })}
                    placeholder="e.g. 285"
                    className="w-full px-3.5 py-2.5 pr-16 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/50 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                    kg/ha
                  </span>
                </div>
                <p className="text-[10px] text-[#5B6777] dark:text-[#9CAF88]/80 mt-1">Optimal: 280 – 560 kg/ha</p>
                {validationErrors.nitrogen && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">{validationErrors.nitrogen}</p>
                )}
              </div>

              {/* Phosphorus */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1">
                  Phosphorus (P)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={form.phosphorus}
                    onChange={(e) => setForm({ ...form, phosphorus: e.target.value })}
                    placeholder="e.g. 18.5"
                    className="w-full px-3.5 py-2.5 pr-16 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/50 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                    kg/ha
                  </span>
                </div>
                <p className="text-[10px] text-[#5B6777] dark:text-[#9CAF88]/80 mt-1">Optimal: 10 – 25 kg/ha</p>
                {validationErrors.phosphorus && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">{validationErrors.phosphorus}</p>
                )}
              </div>

              {/* Potassium */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1">
                  Potassium (K)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={form.potassium}
                    onChange={(e) => setForm({ ...form, potassium: e.target.value })}
                    placeholder="e.g. 210"
                    className="w-full px-3.5 py-2.5 pr-16 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/50 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                    kg/ha
                  </span>
                </div>
                <p className="text-[10px] text-[#5B6777] dark:text-[#9CAF88]/80 mt-1">Optimal: 110 – 280 kg/ha</p>
                {validationErrors.potassium && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">{validationErrors.potassium}</p>
                )}
              </div>

              {/* Soil pH */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1">
                  Soil pH
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="14"
                    value={form.soil_ph}
                    onChange={(e) => setForm({ ...form, soil_ph: e.target.value })}
                    placeholder="e.g. 7.1"
                    className="w-full px-3.5 py-2.5 pr-12 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/50 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                    pH
                  </span>
                </div>
                <p className="text-[10px] text-[#5B6777] dark:text-[#9CAF88]/80 mt-1">Neutral Ideal: 6.5 – 7.5 (0–14)</p>
                {validationErrors.soil_ph && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">{validationErrors.soil_ph}</p>
                )}
              </div>

              {/* Organic Carbon */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1">
                  Organic Carbon (OC)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.organic_carbon}
                    onChange={(e) => setForm({ ...form, organic_carbon: e.target.value })}
                    placeholder="e.g. 0.62"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/50 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                    %
                  </span>
                </div>
                <p className="text-[10px] text-[#5B6777] dark:text-[#9CAF88]/80 mt-1">Target: ≥ 0.50% (Optimal &gt;0.75%)</p>
                {validationErrors.organic_carbon && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">
                    {validationErrors.organic_carbon}
                  </p>
                )}
              </div>

              {/* Electrical Conductivity */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1">
                  Electrical Conductivity (EC)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.electrical_conductivity}
                    onChange={(e) =>
                      setForm({ ...form, electrical_conductivity: e.target.value })
                    }
                    placeholder="e.g. 0.45"
                    className="w-full px-3.5 py-2.5 pr-14 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/50 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                    dS/m
                  </span>
                </div>
                <p className="text-[10px] text-[#5B6777] dark:text-[#9CAF88]/80 mt-1">Safe Non-Saline: &lt; 1.0 dS/m</p>
                {validationErrors.electrical_conductivity && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">
                    {validationErrors.electrical_conductivity}
                  </p>
                )}
              </div>

              {/* Soil Moisture (Optional) */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1">
                  Soil Moisture (Optional)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="100"
                    value={form.soil_moisture}
                    onChange={(e) => setForm({ ...form, soil_moisture: e.target.value })}
                    placeholder="e.g. 38"
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/50 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                  />
                  <span className="absolute inset-y-0 right-3 flex items-center text-[11px] font-semibold text-[#5B6777] dark:text-[#9CAF88]">
                    %
                  </span>
                </div>
                <p className="text-[10px] text-[#5B6777] dark:text-[#9CAF88]/80 mt-1">Ideal Field Range: 20% – 65%</p>
                {validationErrors.soil_moisture && (
                  <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5">
                    {validationErrors.soil_moisture}
                  </p>
                )}
              </div>

              {/* Lab Notes */}
              <div>
                <label className="block text-xs font-bold text-[#153226] dark:text-[#9CAF88] uppercase tracking-wider mb-1">
                  Lab / Field Notes (Optional)
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="e.g. Pre-Rabi KVK report"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-medium text-[#153226] dark:text-[#F7F5EF] placeholder-[#5B6777]/50 dark:placeholder-[#9CAF88]/50 focus:bg-white dark:focus:bg-[#102219] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                />
                <p className="text-[10px] text-[#5B6777] dark:text-[#9CAF88]/80 mt-1">Stored privately with report</p>
              </div>
            </div>

            {/* Submit Actions */}
            <div className="pt-3 border-t border-[#9CAF88]/20 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
              <button
                type="button"
                onClick={handlePreviewOnly}
                className="px-5 py-2.5 rounded-xl border border-[#9CAF88]/40 hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729] text-[#153226] dark:text-[#F7F5EF] font-bold text-xs transition-colors cursor-pointer"
              >
                Preview Analysis Only
              </button>

              <button
                type="submit"
                disabled={savingSoilTest}
                className="px-6 py-2.5 rounded-xl bg-[#E8412C] hover:bg-[#D43420] text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {savingSoilTest ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Saving Report...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Analyze & Save Soil Report</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* 3. Loading State for Saved Reports */}
      {loadingSoilTests && !activeInputForAnalysis && (
        <div className="bg-white dark:bg-[#142B20] rounded-3xl p-8 border border-[#9CAF88]/30 card-soft-shadow flex items-center justify-center gap-3 text-xs text-[#5B6777] dark:text-[#9CAF88]">
          <RefreshCw className="w-5 h-5 text-[#9CAF88] animate-spin" />
          <span>Loading your saved soil health assessments...</span>
        </div>
      )}

      {/* 4. Empty State (no saved tests and no preview yet) */}
      {!loadingSoilTests && !activeInputForAnalysis && (
        <div className="bg-white dark:bg-[#142B20] rounded-3xl p-8 border border-[#9CAF88]/30 card-soft-shadow flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#153226] dark:text-[#C5EF45] bg-[#9CAF88]/20 px-2.5 py-1 rounded-md">
              No Soil Reports Found
            </span>
            <h3 className="text-xl font-extrabold text-[#153226] dark:text-[#F7F5EF]">
              Record Your First Soil Laboratory Report
            </h3>
            <p className="text-xs sm:text-sm text-[#5B6777] dark:text-[#D5E0D6]/85 leading-relaxed">
              AgroVeda AI never displays simulated numbers as your soil data. Enter the N, P, K, pH, Organic Carbon, and EC values from your soil health card above to view visual diagnostics, track history, and receive general agronomic guidance.
            </p>
          </div>
          <SoilLabIllustration />
        </div>
      )}

      {/* 5. Soil Health Analysis & Visualizations */}
      {analysis && activeInputForAnalysis && (
        <>
          <section
            aria-label="Soil Health Summary and Charts"
            className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-6"
          >
            {/* Report Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#9CAF88]/20">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs font-extrabold text-[#153226] dark:text-[#C5EF45] bg-[#9CAF88]/20 px-2.5 py-0.5 rounded-md">
                    {previewInput ? 'Unsaved Preview' : 'Saved Lab Report'}
                  </span>
                  <span className="text-xs text-[#5B6777] dark:text-[#9CAF88] flex items-center gap-1 font-mono">
                    <Calendar className="w-3.5 h-3.5 text-[#9CAF88]" />
                    {activeInputForAnalysis.test_date}
                  </span>
                  <span className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
                    · {activeInputForAnalysis.sample_label || 'Main Field Sample'}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
                  Soil Health Diagnostic Summary
                </h3>
                <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] mt-1 leading-relaxed">
                  {analysis.summaryText}
                </p>
              </div>

              <SoilLabIllustration />
            </div>

            {/* Score Gauge + Acidity/Salinity/Deficiency Summary Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-4">
                <SoilScoreGauge
                  score={analysis.score}
                  measuredCount={analysis.measuredCount}
                  totalParameters={analysis.totalParameters}
                  overallLabel={analysis.overallLabel}
                />
              </div>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88]">
                    Acidity & Alkalinity (pH)
                  </span>
                  <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] leading-relaxed">
                    {analysis.phAssessment}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88]">
                    Salinity Evaluation (EC)
                  </span>
                  <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] leading-relaxed">
                    {analysis.salinityAssessment}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88]">
                    Nutrient Deficiencies
                  </span>
                  {analysis.deficiencies.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {analysis.deficiencies.map((d) => (
                        <span
                          key={d}
                          className="px-2 py-0.5 rounded-md bg-[#E8412C]/15 dark:bg-[#E8412C]/25 text-[#E8412C] dark:text-[#FF8A7A] text-[11px] font-bold"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
                      No deficiencies detected among measured nutrients.
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#5B6777] dark:text-[#9CAF88]">
                    Nutrient Excesses / High Reserves
                  </span>
                  {analysis.excesses.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {analysis.excesses.map((ex) => (
                        <span
                          key={ex}
                          className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-[11px] font-bold"
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF]">
                      No nutrient excesses detected among measured values.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Visual Range Bar Indicators */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#153226] dark:text-[#C5EF45]">
                  Measured Parameters vs. Reference Ranges
                </h4>
                <div className="flex items-center gap-3 text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-2 rounded-full bg-[#9CAF88]/60 inline-block" />
                    <span>Optimal Reference Band</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#153226] dark:bg-[#C5EF45] inline-block" />
                    <span>Measured Value</span>
                  </span>
                </div>
              </div>

              <ParameterRangeBarList evaluations={analysis.evaluations} />
            </div>
          </section>

          {/* 6. General Agronomic Recommendations */}
          <section
            aria-label="Soil Health Recommendations"
            className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#9CAF88]/20">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
                    Soil Management Recommendations
                  </h3>
                  <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                    General guidance highlighting parameters that need attention
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysis.recommendations.map((rec) => {
                const style = getPriorityBadge(rec.priority);
                return (
                  <div
                    key={rec.id}
                    className={`p-5 rounded-2xl border ${style.container} space-y-2.5`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-extrabold text-[#153226] dark:text-[#F7F5EF]">{rec.title}</h4>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shrink-0 ${style.badge}`}
                      >
                        {style.label}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#153226] dark:text-[#C5EF45]">
                      {rec.parameterSummary}
                    </p>
                    <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">{rec.guidance}</p>
                  </div>
                );
              })}
            </div>

            {/* Mandatory Lab & Expert Disclaimer */}
            <div className="p-4 rounded-2xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/30 flex items-start gap-3 text-xs text-[#5B6777] dark:text-[#9CAF88]">
              <AlertTriangle className="w-4 h-4 text-[#E8412C] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong className="text-[#153226] dark:text-[#F7F5EF]">Advisory Disclaimer:</strong> These recommendations provide <strong>general soil management guidance</strong> and intentionally omit exact chemical fertilizer doses, which depend on your specific crop variety, target yield, irrigation, and soil texture. <strong>Accredited laboratory testing and advice from a local agricultural expert or Krishi Vigyan Kendra (KVK) should guide treatment decisions.</strong>
              </p>
            </div>
          </section>
        </>
      )}

      {/* 7. Previous Soil Reports & Historical Comparison */}
      {soilTests.length > 0 && (
        <section
          aria-label="Soil Test History and Comparison"
          className="bg-white dark:bg-[#142B20] rounded-3xl p-6 sm:p-8 border border-[#9CAF88]/30 card-soft-shadow space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#9CAF88]/20">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
                  Saved Soil Reports & Comparison
                </h3>
                <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                  Select any past laboratory report to inspect or compare changes over time
                </p>
              </div>
            </div>

            <span className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] bg-[#F7F5EF] dark:bg-[#0B1913] px-3 py-1.5 rounded-lg border border-[#9CAF88]/30 self-start sm:self-auto">
              {soilTests.length} {soilTests.length === 1 ? 'Saved Report' : 'Saved Reports'}
            </span>
          </div>

          {/* Saved Reports List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {soilTests.map((report) => {
              const isSelected = activeRecord?.id === report.id && !previewInput;
              return (
                <div
                  key={report.id}
                  onClick={() => {
                    setPreviewInput(null);
                    setSelectedReportId(report.id);
                  }}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#F7F5EF] dark:bg-[#0B1913] border-[#153226] dark:border-[#C5EF45] shadow-xs ring-1 ring-[#153226]/20 dark:ring-[#C5EF45]/30'
                      : 'bg-white dark:bg-[#102219] border-[#9CAF88]/30 hover:border-[#9CAF88]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-[#5B6777] dark:text-[#9CAF88]">
                        {report.test_date}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[#9CAF88]/20 text-[#153226] dark:text-[#C5EF45] text-[10px] font-bold">
                        Score: {report.health_score ?? '--'}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-[#153226] dark:text-[#F7F5EF] truncate">
                      {report.sample_label}
                    </h4>
                    <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] mt-1 font-mono">
                      N: {report.nitrogen ?? '—'} · P: {report.phosphorus ?? '—'} · K:{' '}
                      {report.potassium ?? '—'} · pH: {report.soil_ph ?? '—'}
                    </p>
                  </div>

                  <div
                    className="pt-2 border-t border-[#9CAF88]/20 flex items-center justify-between text-[11px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewInput(null);
                        setSelectedReportId(report.id);
                      }}
                      className="font-bold text-[#153226] dark:text-[#C5EF45] hover:text-[#E8412C] cursor-pointer"
                    >
                      {isSelected ? 'Viewing Report' : 'View Analysis →'}
                    </button>

                    {confirmDeleteId === report.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteReport(report.id)}
                          className="px-2 py-0.5 rounded bg-[#E8412C] text-white font-bold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-0.5 rounded bg-slate-200 dark:bg-[#1B3729] text-slate-700 dark:text-[#D5E0D6] font-semibold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(report.id)}
                        className="p-1 text-[#5B6777] dark:text-[#9CAF88] hover:text-[#E8412C] rounded transition-colors cursor-pointer"
                        title="Delete report"
                        aria-label={`Delete report from ${report.test_date}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Comparison Tool (when 2+ reports exist) */}
          {soilTests.length >= 2 && activeRecord && (
            <div className="pt-5 border-t border-[#9CAF88]/20 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-[#E8412C]" />
                  <h4 className="text-sm font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                    Compare With Another Report
                  </h4>
                </div>

                <select
                  value={compareId}
                  onChange={(e) => setCompareId(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/40 text-xs font-bold text-[#153226] dark:text-[#F7F5EF] focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88] dark:focus:ring-[#C5EF45]"
                >
                  {soilTests
                    .filter((t) => t.id !== activeRecord.id)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.test_date} — {t.sample_label} (Score: {t.health_score ?? '--'})
                      </option>
                    ))}
                </select>
              </div>

              {comparisonRecord ? (
                <SoilComparisonChart
                  primaryTest={activeRecord}
                  comparisonTest={comparisonRecord}
                />
              ) : (
                <div className="p-4 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] text-xs text-[#5B6777] dark:text-[#9CAF88] flex items-center gap-2">
                  <Info className="w-4 h-4 text-[#9CAF88]" />
                  <span>Select another report above to compare soil changes over time.</span>
                </div>
              )}
            </div>
          )}
        </section>
      )}
        </>
      )}
    </div>
  );
};
