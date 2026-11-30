import React, { useState } from 'react';
import { 
  Sprout, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  Droplets, 
  Clock, 
  TrendingUp, 
  IndianRupee,
  Layers
} from 'lucide-react';

import wheatImg from '../../assets/images/crop_wheat_ears_1794468292489.jpg';
import mustardImg from '../../assets/images/crop_mustard_yellow_1794468293856.jpg';
import cottonImg from '../../assets/images/crop_cotton_bolls_1794468292864.jpg';

interface CropRecommendationsProps {
  onSelectCropModal?: (cropName: string) => void;
}

export const CropRecommendations: React.FC<CropRecommendationsProps> = ({ onSelectCropModal }) => {
  const [selectedCropId, setSelectedCropId] = useState<string>('wheat');

  const recommendations = [
    {
      id: 'wheat',
      name: 'Wheat (गेहूं)',
      variety: 'PBW-725 / HD-3086',
      suitability: '94%',
      status: 'Top Recommended for Rabi 2026',
      image: wheatImg,
      revenuePerAcre: '₹58,400',
      duration: '135 - 142 Days',
      waterNeed: 'Medium (400 mm)',
      sowingWindow: 'Nov 12 – Nov 24',
      soilMatch: 'Alluvial Loam (Perfect)',
      highlights: [
        'Resistant to Yellow Rust & heat stress',
        'High protein grain; strong Mandi demand',
        'Expected yield: 22.4 Qtl/Acre',
      ],
    },
    {
      id: 'mustard',
      name: 'Yellow Mustard (सरसों)',
      variety: 'Pusa Bold / RH-725',
      suitability: '88%',
      status: 'High Margin Alternative',
      image: mustardImg,
      revenuePerAcre: '₹52,800',
      duration: '115 - 125 Days',
      waterNeed: 'Low (250 mm)',
      sowingWindow: 'Immediate (Till Nov 18)',
      soilMatch: 'Well-Drained Loam',
      highlights: [
        'Requires 40% less irrigation than wheat',
        'High oil content (41.5%)',
        'Leaves residue for summer green manuring',
      ],
    },
    {
      id: 'cotton',
      name: 'Cotton (कपास - Next Kharif)',
      variety: 'Bt Hybrid RCH-659',
      suitability: '76%',
      status: 'Upcoming Summer Rotation',
      image: cottonImg,
      revenuePerAcre: '₹68,000',
      duration: '160 - 175 Days',
      waterNeed: 'Medium-High (650 mm)',
      sowingWindow: 'April - May 2027',
      soilMatch: 'Deep Loam & Black Soil',
      highlights: [
        'Excellent rotation crop after Rabi pulses',
        'Strong boll retention and pest tolerance',
        'Long staple fiber premium rate',
      ],
    },
  ];

  return (
    <div className="bg-white dark:bg-[#142B20] rounded-2xl p-6 border border-[#9CAF88]/30 card-soft-shadow">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-5 border-b border-[#9CAF88]/20 gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#153226] dark:text-[#C5EF45] mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E8412C]" />
            <span>AI Agro-Climatic Matchmaking</span>
          </div>
          <h3 className="text-xl font-bold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
            Recommended Crops for Your Soil & Season
          </h3>
          <p className="text-xs text-[#5B6777] dark:text-[#9CAF88] mt-0.5">
            Ranked by soil chemistry, groundwater table, historical rainfall, and regional APMC market prices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#9CAF88]/15 text-[#153226] dark:text-[#C5EF45]">
            3 Verified Matches
          </span>
        </div>
      </div>

      {/* Cards Grid: Realistic Crop Photography */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        {recommendations.map((crop) => {
          const isSelected = selectedCropId === crop.id;
          return (
            <div
              key={crop.id}
              className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-200 ${
                isSelected
                  ? 'border-[#153226] dark:border-[#C5EF45] ring-2 ring-[#9CAF88]/50 shadow-md bg-[#F7F5EF]/30 dark:bg-[#102219]'
                  : 'border-[#9CAF88]/25 hover:border-[#9CAF88]/60 bg-white dark:bg-[#0B1913]'
              }`}
            >
              <div>
                {/* Crop Photo with Aspect Ratio */}
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-[#102219]">
                  <img
                    src={crop.image}
                    alt={crop.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent pointer-events-none" />
                  
                  {/* Top Match Tag */}
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-xs text-[#153226] text-xs font-extrabold shadow-xs">
                      {crop.suitability} Match
                    </span>
                  </div>

                  {/* Bottom Crop Name inside Photo */}
                  <div className="absolute bottom-2.5 left-3 right-3 text-white">
                    <span className="text-[11px] text-[#9CAF88] font-semibold block">
                      {crop.variety}
                    </span>
                    <h4 className="text-base font-bold text-white tracking-tight leading-snug">
                      {crop.name}
                    </h4>
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-[#9CAF88]/15">
                    <span className="text-[#5B6777] dark:text-[#9CAF88]">Est. Revenue/Acre</span>
                    <span className="font-extrabold text-[#153226] dark:text-[#F7F5EF] tabular-nums text-sm">
                      {crop.revenuePerAcre}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] text-[#2D3748] dark:text-[#D5E0D6]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#9CAF88] shrink-0" />
                      <span>{crop.duration}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5 text-[#9CAF88] shrink-0" />
                      <span>{crop.waterNeed}</span>
                    </div>
                  </div>

                  <div className="pt-2 text-xs text-[#153226] dark:text-[#F7F5EF] font-medium bg-[#F7F5EF] dark:bg-[#142B20] p-2.5 rounded-xl border border-[#9CAF88]/20">
                    <span className="text-[10px] uppercase font-bold text-[#5B6777] dark:text-[#9CAF88] block">
                      Sowing Window:
                    </span>
                    <span className="font-semibold text-[#E8412C] dark:text-[#FF7B6B]">{crop.sowingWindow}</span>
                  </div>

                  {/* Agronomic Highlights */}
                  <ul className="space-y-1.5 pt-1 text-[11px] text-[#5B6777] dark:text-[#9CAF88]">
                    {crop.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-[#9CAF88] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Button */}
              <div className="p-4 pt-0">
                <button
                  onClick={() => {
                    setSelectedCropId(crop.id);
                    if (onSelectCropModal) onSelectCropModal(crop.name);
                  }}
                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#153226] dark:bg-[#C5EF45] text-white dark:text-[#153226] hover:bg-[#0D2018] dark:hover:bg-[#D2F65A]'
                      : 'bg-[#9CAF88]/20 text-[#153226] dark:text-[#F7F5EF] hover:bg-[#9CAF88]/30'
                  }`}
                >
                  <span>{isSelected ? 'Selected for Field Advisory' : 'Choose This Variety'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
