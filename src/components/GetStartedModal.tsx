import React, { useState } from 'react';
import { X, CheckCircle2, ArrowRight, LocateFixed } from 'lucide-react';
import { BrandMark } from './BrandLogo';
import { useLocationContext } from '../context/LocationContext';

interface GetStartedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GetStartedModal: React.FC<GetStartedModalProps> = ({ isOpen, onClose }) => {
  const { openLocationPicker } = useLocationContext();
  const [step, setStep] = useState(1);
  const [farmData, setFarmData] = useState({
    state: 'Punjab',
    district: 'Ludhiana',
    soilType: 'Alluvial Loam',
    acreage: '5',
    season: 'Rabi (Winter)',
    crop: 'Wheat (गेहूं)',
  });
  const [analyzing, setAnalyzing] = useState(false);

  if (!isOpen) return null;

  const handleNext = () => {
    if (step === 2) {
      setAnalyzing(true);
      setTimeout(() => {
        setAnalyzing(false);
        setStep(3);
      }, 900);
    } else {
      setStep((prev) => prev + 1);
    }
  };

  const handleReset = () => {
    setStep(1);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#F7F5EF] dark:bg-[#0B1913] rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 flex flex-col my-auto relative">
        
        {/* Header */}
        <div className="bg-white dark:bg-[#142B20] px-6 sm:px-8 py-5 border-b border-[#9CAF88]/20 dark:border-[#9CAF88]/25 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark variant="light" size="sm" />
            <div>
              <h3 className="text-lg font-bold text-[#153226] dark:text-[#F7F5EF]">
                AgroVeda Quick Farm Setup
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                Step {step} of 3 · AI Field Diagnostic Preview
              </p>
            </div>
          </div>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] hover:bg-[#9CAF88]/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="bg-white dark:bg-[#142B20] p-4 rounded-xl border border-[#9CAF88]/20 dark:border-[#9CAF88]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-[#E8412C] uppercase tracking-wider block mb-1">
                    Step 1: Location &amp; Land Size
                  </span>
                  <p className="text-sm text-[#2D3748] dark:text-[#D5E0D6]">
                    Select your farming region or pinpoint it directly on the map / live GPS.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    openLocationPicker({
                      syncFarmDetails: false,
                      onConfirm: (loc) => {
                        setFarmData((prev) => ({
                          ...prev,
                          state: loc.state || prev.state,
                          district: loc.district || loc.village || prev.district,
                        }));
                      },
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
                >
                  <LocateFixed className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Map / Live GPS</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                    State
                  </label>
                  <select
                    value={farmData.state}
                    onChange={(e) => setFarmData({ ...farmData, state: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] text-sm focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                  >
                    <option value="Punjab">Punjab</option>
                    <option value="Haryana">Haryana</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Gujarat">Gujarat</option>
                    <option value="Karnataka">Karnataka</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                    District / Tehsil
                  </label>
                  <input
                    type="text"
                    value={farmData.district}
                    onChange={(e) => setFarmData({ ...farmData, district: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] text-sm focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                    placeholder="e.g. Ludhiana or Karnal"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                  Total Farm Acreage (Acres)
                </label>
                <div className="flex items-center gap-3">
                  {['2', '5', '10', '25+'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFarmData({ ...farmData, acreage: val })}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                        farmData.acreage === val
                          ? 'bg-[#153226] dark:bg-[#C5EF45] text-white dark:text-[#153226] border-[#153226] dark:border-[#C5EF45]'
                          : 'bg-white dark:bg-[#142B20] text-[#2D3748] dark:text-[#D5E0D6] border-[#9CAF88]/30 dark:border-[#9CAF88]/25 hover:border-[#9CAF88]'
                      }`}
                    >
                      {val} Acres
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full mt-4 py-3 bg-[#E8412C] hover:bg-[#D43420] text-white font-semibold rounded-xl text-sm transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Continue to Soil & Crop Details</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <div className="bg-white dark:bg-[#142B20] p-4 rounded-xl border border-[#9CAF88]/20 dark:border-[#9CAF88]/25">
                <span className="text-xs font-bold text-[#E8412C] uppercase tracking-wider block mb-1">
                  Step 2: Soil Profile & Target Crop
                </span>
                <p className="text-sm text-[#2D3748] dark:text-[#D5E0D6]">
                  Tell us your predominant soil characteristic and crop to generate instant advisory.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                  Soil Texture
                </label>
                <select
                  value={farmData.soilType}
                  onChange={(e) => setFarmData({ ...farmData, soilType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] text-sm focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                >
                  <option value="Alluvial Loam">Alluvial Loam (उपजाऊ दोमट मिट्टी)</option>
                  <option value="Black Cotton Soil">Black Cotton Soil (काली कपासी मिट्टी)</option>
                  <option value="Red Sandy Soil">Red Sandy Soil (लाल रेतीली मिट्टी)</option>
                  <option value="Clayey Loam">Clayey Loam (चिकनी दोमट मिट्टी)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#153226] dark:text-[#D5E0D6] uppercase tracking-wider mb-1.5">
                  Target Crop for Upcoming Season
                </label>
                <select
                  value={farmData.crop}
                  onChange={(e) => setFarmData({ ...farmData, crop: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF] text-sm focus:outline-hidden focus:ring-2 focus:ring-[#9CAF88]"
                >
                  <option value="Wheat (गेहूं)">Wheat (गेहूं - HD-3086 / PBW-725)</option>
                  <option value="Mustard (सरसों)">Mustard (सरसों - Pusa Bold)</option>
                  <option value="Paddy (धान)">Paddy (धान - Pusa Basmati 1121)</option>
                  <option value="Cotton (कपास)">Cotton (कपास - BT Cotton Hybrid)</option>
                  <option value="Sugarcane (गन्ना)">Sugarcane (गन्ना - Co-0238)</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="py-3 px-4 bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 text-[#2D3748] dark:text-[#F7F5EF] hover:text-[#153226] font-semibold rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={analyzing}
                  className="flex-1 py-3 bg-[#E8412C] hover:bg-[#D43420] text-white font-semibold rounded-xl text-sm transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                >
                  {analyzing ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Synthesizing Regional Satellite Data...</span>
                    </div>
                  ) : (
                    <>
                      <span>Generate AI Diagnostic Advisory</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="bg-[#153226] text-white p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#9CAF88] uppercase tracking-wider">
                    Instant AI Advisory Generated
                  </span>
                  <span className="text-xs bg-[#9CAF88]/20 px-2 py-0.5 rounded text-[#C5EF45] font-semibold">
                    Regional Field Model
                  </span>
                </div>
                <h4 className="text-lg font-bold">
                  {farmData.crop} in {farmData.district}, {farmData.state}
                </h4>
                <p className="text-xs text-white/80 mt-1">
                  Field Area: {farmData.acreage} Acres · Soil: {farmData.soilType}
                </p>
              </div>

              <div className="bg-white dark:bg-[#142B20] rounded-2xl p-5 border border-[#9CAF88]/30 dark:border-[#9CAF88]/25 space-y-3.5">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-[#9CAF88]/20 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-[#153226] dark:text-[#C5EF45]" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] block">
                      Recommended Sowing Window
                    </span>
                    <span className="text-xs text-[#2D3748] dark:text-[#D5E0D6]">
                      Ideal between Nov 14 – Nov 22. Soil temperature will stabilize at optimal 18°C–21°C.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-[#9CAF88]/20 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-[#153226] dark:text-[#C5EF45]" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] block">
                      NPK Fertilizer Strategy
                    </span>
                    <span className="text-xs text-[#2D3748] dark:text-[#D5E0D6]">
                      Apply 55kg DAP + 20kg MOP as basal dose. Split Urea into 2 top-dressings at 21 and 42 days.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-[#9CAF88]/20 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4 text-[#153226] dark:text-[#C5EF45]" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#153226] dark:text-[#F7F5EF] block">
                      10-Day Climate Outlook
                    </span>
                    <span className="text-xs text-[#2D3748] dark:text-[#D5E0D6]">
                      Zero unseasonal precipitation predicted; low frost index. Moisture retention estimated at 64%.
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="w-full py-3 bg-[#E8412C] hover:bg-[#D43420] text-white font-semibold rounded-xl text-sm transition-all shadow-xs cursor-pointer"
              >
                Close & Return to Landing Page
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
