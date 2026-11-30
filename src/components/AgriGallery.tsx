import React, { useState } from 'react';
import { Sprout, Eye, Maximize2, X, CheckCircle2, ChevronRight } from 'lucide-react';

import soilImg from '../assets/images/agri_soil_health_1794467372203.jpg';
import canopyImg from '../assets/images/agri_crop_canopy_1794467372593.jpg';
import harvestImg from '../assets/images/agri_golden_harvest_1794467373121.jpg';
import farmerImg from '../assets/images/hero_indian_farmer_1794467372401.jpg';

interface GalleryItem {
  id: string;
  title: string;
  category: string;
  stage: string;
  imageSrc: string;
  aspect: string;
  description: string;
  keyMetric: string;
}

export const AgriGallery: React.FC = () => {
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const galleryItems: GalleryItem[] = [
    {
      id: 'soil-seedling',
      title: 'Soil Vitality & Seed Germination',
      category: 'Soil Health',
      stage: 'Phase 1: Pre-Sowing & Emergence',
      imageSrc: soilImg,
      aspect: 'aspect-[4/3]',
      description:
        'Weathered hands holding nutrient-dense loamy topsoil and young green shoots. Real-time soil sensor data maps organic matter, moisture retention, and microbial biodiversity to create tailored seedbed treatments.',
      keyMetric: 'Optimal pH: 6.8 · NPK Balanced',
    },
    {
      id: 'crop-canopy',
      title: 'Precision Irrigation & Canopy Health',
      category: 'Crop Growth',
      stage: 'Phase 2: Vegetative Growth',
      imageSrc: canopyImg,
      aspect: 'aspect-[4/3]',
      description:
        'Panoramic aerial view of thriving green crop fields nourished by planned canal waterways and drip channels. Multispectral satellite scans verify chlorophyll saturation and early moisture stress detection.',
      keyMetric: 'NDVI Vegetation Index: 0.82 (Excellent)',
    },
    {
      id: 'golden-harvest',
      title: 'Bountiful Grain Harvest & Reaping',
      category: 'Harvest',
      stage: 'Phase 3: Maturation & Harvesting',
      imageSrc: harvestImg,
      aspect: 'aspect-[4/3]',
      description:
        'Golden wheat swaying under twilight skies as farmers reap peak maturity grains. Predictive harvest modeling prevents premature cutting and rain damage while correlating with APMC mandi pricing peaks.',
      keyMetric: 'Moisture at Harvest: 12.4% (Ideal)',
    },
    {
      id: 'farmer-field',
      title: 'Farmer Empowerment on the Ground',
      category: 'Advisory',
      stage: 'Phase 4: Field Execution',
      imageSrc: farmerImg,
      aspect: 'aspect-[4/3]',
      description:
        'Dedicated cultivator inspecting healthy crop stalks with confidence. Every advisory reaches farmers in vernacular languages with easy-to-follow spray dosages and irrigation recommendations.',
      keyMetric: '24/7 AgroVeda Assistant Connected',
    },
  ];

  const filteredItems = filter === 'all' 
    ? galleryItems 
    : galleryItems.filter(item => item.category.toLowerCase().includes(filter.toLowerCase()));

  return (
    <section id="gallery" className="py-24 bg-white dark:bg-[#0F2119] relative border-t border-[#9CAF88]/20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#153226] dark:text-[#C5EF45] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E8412C]" />
              <span>Real Field Photography</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
              From Seed to Grain: Agriculture in Motion
            </h2>
            <p className="mt-3 text-base text-[#2D3748] dark:text-[#D5E0D6]">
              Witness the four vital stages of the agrarian cycle enhanced by AgroVeda AI’s intelligence.
            </p>
          </div>

          {/* Interactive Filter Controls (Allowed per design rules) */}
          <div className="flex items-center gap-1.5 p-1 bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 rounded-xl shrink-0">
            {['all', 'Soil', 'Crop', 'Harvest'].map((category) => (
              <button
                key={category}
                onClick={() => setFilter(category)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  filter === category
                    ? 'bg-white dark:bg-[#142B20] text-[#153226] dark:text-[#C5EF45] shadow-xs'
                    : 'text-[#5B6777] dark:text-[#9CAF88] hover:text-[#153226] dark:hover:text-[#F7F5EF]'
                }`}
              >
                {category === 'all' ? 'All Phases' : category}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid: Real Agricultural Photography */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="group bg-[#F7F5EF] dark:bg-[#142B20] rounded-2xl sm:rounded-3xl overflow-hidden border border-[#9CAF88]/30 card-soft-shadow card-hover-shadow flex flex-col transition-all"
            >
              {/* Image Container with Consistent Aspect Ratio */}
              <div className="relative aspect-[16/10] overflow-hidden bg-[#153226]/5">
                <img
                  src={item.imageSrc}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />

                {/* Subtle scrim overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#153226]/75 via-[#153226]/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                {/* Top Badge: Category */}
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-xs text-[#153226] text-xs font-bold shadow-xs">
                    {item.category}
                  </span>
                </div>

                {/* Full-view button */}
                <button
                  onClick={() => setActiveItem(item)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/40 backdrop-blur-xs text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60 cursor-pointer"
                  aria-label="Enlarge image"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>

                {/* Bottom Overlay Info */}
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="text-xs text-[#9CAF88] font-medium tracking-wide">
                    {item.stage}
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white mt-0.5">
                    {item.title}
                  </h3>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex flex-col justify-between flex-1">
                <p className="text-sm text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed mb-4">
                  {item.description}
                </p>

                <div className="pt-4 border-t border-[#9CAF88]/20 flex items-center justify-between text-xs font-semibold text-[#153226] dark:text-[#F7F5EF]">
                  <span className="flex items-center gap-1.5">
                    <Sprout className="w-4 h-4 text-[#9CAF88]" />
                    <span>{item.keyMetric}</span>
                  </span>
                  <button
                    onClick={() => setActiveItem(item)}
                    className="text-[#E8412C] dark:text-[#FF7B6B] hover:text-[#D43420] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span>View Details</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#142B20] rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-[#9CAF88]/30 flex flex-col max-h-[90vh]">
            <div className="relative aspect-[16/10] bg-black">
              <img
                src={activeItem.imageSrc}
                alt={activeItem.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setActiveItem(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 overflow-y-auto">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9CAF88] block mb-1">
                {activeItem.stage}
              </span>
              <h3 className="text-2xl font-bold text-[#153226] dark:text-[#F7F5EF] mb-3">
                {activeItem.title}
              </h3>
              <p className="text-[#2D3748] dark:text-[#D5E0D6] text-sm sm:text-base leading-relaxed mb-6">
                {activeItem.description}
              </p>
              <div className="p-4 bg-[#F7F5EF] dark:bg-[#0B1913] rounded-xl border border-[#9CAF88]/30 flex items-center justify-between">
                <span className="text-xs text-[#5B6777] dark:text-[#9CAF88]">Key Sensor Benchmark:</span>
                <span className="text-sm font-bold text-[#153226] dark:text-[#C5EF45]">{activeItem.keyMetric}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
