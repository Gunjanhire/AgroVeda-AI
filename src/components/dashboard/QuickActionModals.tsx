import React, { useState } from 'react';
import { 
  X, 
  FlaskConical, 
  Sprout, 
  TrendingUp, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  Calculator,
  IndianRupee,
  Layers
} from 'lucide-react';

interface QuickActionModalsProps {
  modalType: 'soil' | 'crop' | 'yield' | null;
  onClose: () => void;
}

export const QuickActionModals: React.FC<QuickActionModalsProps> = ({ modalType, onClose }) => {
  if (!modalType) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#F7F5EF] dark:bg-[#0B1913] rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-[#9CAF88]/30 flex flex-col my-auto relative">
        
        {/* Modal Header */}
        <div className="bg-white dark:bg-[#142B20] px-6 sm:px-8 py-5 border-b border-[#9CAF88]/20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center text-[#153226] dark:text-[#C5EF45]">
              {modalType === 'soil' && <FlaskConical className="w-5 h-5" />}
              {modalType === 'crop' && <Sprout className="w-5 h-5" />}
              {modalType === 'yield' && <TrendingUp className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#153226] dark:text-[#F7F5EF]">
                {modalType === 'soil' && 'Quick Soil Health Analysis'}
                {modalType === 'crop' && 'Instant Crop Matcher'}
                {modalType === 'yield' && 'Yield & Revenue Estimator'}
              </h3>
              <p className="text-xs text-[#5B6777] dark:text-[#9CAF88]">
                AgroVeda Interactive Agronomic Tool (Preview Mode)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF] hover:bg-[#9CAF88]/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content depending on modalType */}
        <div className="p-6 sm:p-8">
          {modalType === 'soil' && <SoilActionContent onClose={onClose} />}
          {modalType === 'crop' && <CropActionContent onClose={onClose} />}
          {modalType === 'yield' && <YieldActionContent onClose={onClose} />}
        </div>

      </div>
    </div>
  );
};

// 1. Soil Analysis Action Content
const SoilActionContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [parcel, setParcel] = useState('Block-A');
  const [soilType, setSoilType] = useState('Alluvial Loam');
  const [analyzed, setAnalyzed] = useState(false);

  return (
    <div className="space-y-4">
      {analyzed ? (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-4 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold text-[#153226] dark:text-[#F7F5EF]">Diagnostic Result: {parcel}</span>
              <span className="px-2 py-0.5 rounded bg-[#9CAF88]/20 text-[#153226] dark:text-[#C5EF45] font-bold text-[10px]">
                Score: 84 / 100
              </span>
            </div>
            <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">
              Nitrogen status is <strong>Medium-Good (290 kg/ha)</strong>. Phosphorus is adequate. Recommended fertilizer ratio for wheat basal application: <strong>50kg DAP + 25kg MOP</strong> per acre.
            </p>
          </div>
          <button
            onClick={() => setAnalyzed(false)}
            className="w-full py-2.5 bg-[#9CAF88]/20 text-[#153226] dark:text-[#F7F5EF] font-bold rounded-xl text-xs hover:bg-[#9CAF88]/30 transition-colors cursor-pointer"
          >
            Test Another Parcel
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-[#153226] dark:bg-[#C5EF45] text-white dark:text-[#153226] font-bold rounded-xl text-xs cursor-pointer"
          >
            Done
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6]">
            Select your farm parcel to trigger instant sensor recalculation and fertilizer prescription.
          </p>
          <div>
            <label className="block text-xs font-semibold text-[#153226] dark:text-[#9CAF88] uppercase mb-1">
              Select Field Parcel
            </label>
            <select
              value={parcel}
              onChange={(e) => setParcel(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-medium text-[#153226] dark:text-[#F7F5EF]"
            >
              <option value="Block-A (4.5 Acres)">Block-A (4.5 Acres, North canal)</option>
              <option value="Block-B (4.0 Acres)">Block-B (4.0 Acres, South tube-well)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#153226] dark:text-[#9CAF88] uppercase mb-1">
              Predominant Texture
            </label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-medium text-[#153226] dark:text-[#F7F5EF]"
            >
              <option value="Alluvial Loam">Alluvial Loam</option>
              <option value="Clayey Loam">Clayey Loam</option>
              <option value="Sandy Loam">Sandy Loam</option>
            </select>
          </div>
          <button
            onClick={() => setAnalyzed(true)}
            className="w-full py-3 bg-[#E8412C] hover:bg-[#D43420] text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Run Real-Time Soil Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

// 2. Crop Recommendation Action Content
const CropActionContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [season, setSeason] = useState('Rabi 2026');
  const [irrigation, setIrrigation] = useState('Canal + Drip');
  const [matched, setMatched] = useState(false);

  return (
    <div className="space-y-4">
      {matched ? (
        <div className="space-y-3 animate-in fade-in duration-200">
          <div className="p-4 rounded-xl bg-[#153226] text-white">
            <span className="text-[10px] uppercase font-bold text-[#9CAF88] block mb-1">
              Top Algorithm Match
            </span>
            <h4 className="text-base font-bold">Wheat PBW-725 (94% Fit)</h4>
            <p className="text-xs text-white/80 mt-1">
              Projected ROI: +32% margin with current MSP price floor of ₹2,425/Quintal.
            </p>
          </div>
          <button
            onClick={() => setMatched(false)}
            className="w-full py-2.5 bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-[#153226] dark:text-[#F7F5EF] font-bold rounded-xl text-xs cursor-pointer"
          >
            Adjust Parameters
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-[#E8412C] text-white font-bold rounded-xl text-xs cursor-pointer"
          >
            Save to Active Crop Plan
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-[#2D3748] dark:text-[#D5E0D6]">
            Match your upcoming acreage to the best certified seeds suited for water availability and local Mandis.
          </p>
          <div>
            <label className="block text-xs font-semibold text-[#153226] dark:text-[#9CAF88] uppercase mb-1">
              Agricultural Season
            </label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-medium text-[#153226] dark:text-[#F7F5EF]"
            >
              <option value="Rabi 2026">Rabi 2026 (Winter Sowing)</option>
              <option value="Zaid 2027">Zaid 2027 (Summer Intercrop)</option>
              <option value="Kharif 2027">Kharif 2027 (Monsoon Crops)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#153226] dark:text-[#9CAF88] uppercase mb-1">
              Water Source Access
            </label>
            <select
              value={irrigation}
              onChange={(e) => setIrrigation(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-medium text-[#153226] dark:text-[#F7F5EF]"
            >
              <option value="Canal + Tube-well">Canal + Tube-well (Abundant)</option>
              <option value="Tube-well Only">Tube-well Only (Medium)</option>
              <option value="Rainfed / Limited">Rainfed / Limited Drip</option>
            </select>
          </div>
          <button
            onClick={() => setMatched(true)}
            className="w-full py-3 bg-[#E8412C] hover:bg-[#D43420] text-white font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Compute Crop Suitability Rankings</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

// 3. Yield Prediction Action Content
const YieldActionContent: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [acres, setAcres] = useState(8.5);
  const [selectedCrop, setSelectedCrop] = useState('Wheat (PBW-725)');

  const expectedYieldPerAcre = selectedCrop.includes('Wheat') ? 22.4 : selectedCrop.includes('Mustard') ? 11.2 : 14.0;
  const mspPrice = selectedCrop.includes('Wheat') ? 2425 : selectedCrop.includes('Mustard') ? 5950 : 7120;
  const totalQuintals = (acres * expectedYieldPerAcre).toFixed(1);
  const totalRevenue = Math.round(Number(totalQuintals) * mspPrice).toLocaleString('en-IN');

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-[#153226] dark:text-[#9CAF88] uppercase mb-1">
            Farm Acreage
          </label>
          <input
            type="number"
            min="1"
            max="100"
            step="0.5"
            value={acres}
            onChange={(e) => setAcres(Number(e.target.value) || 1)}
            className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-bold text-[#153226] dark:text-[#F7F5EF]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#153226] dark:text-[#9CAF88] uppercase mb-1">
            Planned Crop
          </label>
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/30 text-xs font-medium text-[#153226] dark:text-[#F7F5EF]"
          >
            <option value="Wheat (PBW-725)">Wheat (PBW-725)</option>
            <option value="Yellow Mustard">Yellow Mustard (Pusa Bold)</option>
            <option value="Cotton Hybrid">Cotton Hybrid</option>
          </select>
        </div>
      </div>

      <div className="p-4 bg-white dark:bg-[#142B20] rounded-xl border border-[#9CAF88]/30 space-y-3">
        <div className="flex items-center justify-between text-xs pb-2 border-b border-[#9CAF88]/20">
          <span className="text-[#5B6777] dark:text-[#9CAF88]">Estimated Yield Per Acre</span>
          <span className="font-extrabold text-[#153226] dark:text-[#F7F5EF]">{expectedYieldPerAcre} Qtl / Acre</span>
        </div>
        <div className="flex items-center justify-between text-xs pb-2 border-b border-[#9CAF88]/20">
          <span className="text-[#5B6777] dark:text-[#9CAF88]">Total Expected Production</span>
          <span className="font-extrabold text-[#153226] dark:text-[#F7F5EF] font-mono text-sm">{totalQuintals} Quintals</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#5B6777] dark:text-[#9CAF88]">Gross Mandi Revenue (MSP)</span>
          <span className="font-extrabold text-[#E8412C] dark:text-[#FF7B6B] text-base font-mono">₹{totalRevenue}</span>
        </div>
      </div>

      <p className="text-[11px] text-[#5B6777] dark:text-[#9CAF88] text-center">
        * Based on standard agronomical ICAR crop models with compliant NPK fertilizer schedule.
      </p>

      <button
        onClick={onClose}
        className="w-full py-3 bg-[#153226] hover:bg-[#0D2018] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] font-bold rounded-xl text-xs transition-colors cursor-pointer"
      >
        Close Calculator
      </button>
    </div>
  );
};
