import React from 'react';
import { 
  FlaskConical, 
  CloudSun, 
  Sprout, 
  TrendingUp, 
  Bot, 
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

interface FeaturesProps {
  onSelectFeature?: (featureName: string) => void;
}

export const Features: React.FC<FeaturesProps> = ({ onSelectFeature }) => {
  const features = [
    {
      id: 'soil-analysis',
      title: 'Soil Analysis',
      subtitle: 'Nutrient & Mineral Health',
      icon: FlaskConical,
      accent: 'border-[#9CAF88]/40 hover:border-[#9CAF88]',
      badgeColor: 'bg-[#9CAF88]/15 text-[#153226]',
      description:
        'Instant NPK (Nitrogen, Phosphorus, Potassium) profiling, soil pH calibration, and organic carbon diagnostics. Receive precise micro-nutrient guidance to restore soil vitality and curb excessive chemical spending.',
      metrics: ['NPK Profiling', 'pH & Moisture', 'Custom Dosage'],
      highlight: 'Saves 30% on Fertilizer Costs',
      span: 'lg:col-span-4'
    },
    {
      id: 'weather-intelligence',
      title: 'Weather Intelligence',
      subtitle: '1km² Micro-Climate Forecasts',
      icon: CloudSun,
      accent: 'border-[#9CAF88]/40 hover:border-[#9CAF88]',
      badgeColor: 'bg-[#9CAF88]/15 text-[#153226]',
      description:
        'Hyper-local 15-day precipitation forecasts, unseasonal storm alerts, frost warnings, and monsoon tracking so you never lose sown crops to sudden climate disruptions.',
      metrics: ['Rainfall Probabilities', 'Extreme Weather Alerts', 'Wind & Humidity'],
      highlight: '72hr Early Warning Shield',
      span: 'lg:col-span-4'
    },
    {
      id: 'crop-recommendation',
      title: 'Crop Recommendation',
      subtitle: 'Agro-Climatic Matchmaking',
      icon: Sprout,
      accent: 'border-[#9CAF88]/40 hover:border-[#9CAF88]',
      badgeColor: 'bg-[#9CAF88]/15 text-[#153226]',
      description:
        'AI algorithms analyze your field’s soil composition, water availability, historical yields, and APMC mandi market trends to recommend the most profitable crop varieties for the upcoming season.',
      metrics: ['Soil-Seed Matching', 'Mandi Price Correlation', 'Rotation Planning'],
      highlight: 'Maximizes Per-Acre Return',
      span: 'lg:col-span-4'
    },
    {
      id: 'yield-prediction',
      title: 'Yield Prediction',
      subtitle: 'Harvest & Revenue Forecasting',
      icon: TrendingUp,
      accent: 'border-[#9CAF88]/40 hover:border-[#9CAF88]',
      badgeColor: 'bg-[#9CAF88]/15 text-[#153226]',
      description:
        'Continuous crop health monitoring powered by satellite NDVI vegetation indices and heat-unit accumulation models to forecast harvest output tonnage weeks in advance.',
      metrics: ['NDVI Health Tracking', 'Output Tonnage Est.', 'Harvest Date Timing'],
      highlight: '±4% Prediction Variance',
      span: 'lg:col-span-6'
    },
    {
      id: 'ai-farming-assistant',
      title: 'AI Farming Assistant',
      subtitle: '24/7 Multilingual Voice & Chat',
      icon: Bot,
      accent: 'border-[#E8412C]/30 hover:border-[#E8412C]',
      badgeColor: 'bg-[#E8412C]/10 text-[#E8412C]',
      description:
        'Instant agricultural assistance in Hindi, Marathi, Punjabi, Telugu, Tamil, and English. Upload leaf photos for instant disease detection, pest mitigation steps, and organic remedies.',
      metrics: ['Photo Pest Diagnosis', 'Voice Q&A in 8 Languages', 'Government Scheme Info'],
      highlight: 'Real-time Agronomist Intelligence',
      span: 'lg:col-span-6'
    },
  ];

  return (
    <section id="features" className="py-24 bg-[#F7F5EF] dark:bg-[#0B1913] relative transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#153226] dark:text-[#C5EF45] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E8412C]" />
            <span>Comprehensive AgriTech Suite</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight text-balance">
            Everything You Need for a Bountiful Season
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">
            Five core intelligent modules engineered to convert complex soil, satellite, and meteorology data into clear, field-ready actions.
          </p>
        </div>

        {/* Feature Cards Grid (Asymmetric 3-col on top, 2-col on bottom) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 lg:gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.id}
                className={`${feature.span} group relative bg-white dark:bg-[#142B20] rounded-2xl p-7 sm:p-8 border ${feature.accent} card-soft-shadow card-hover-shadow flex flex-col justify-between transition-all duration-300`}
              >
                <div>
                  {/* Top Row: Icon + Subtitle */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-14 h-14 rounded-xl bg-[#F7F5EF] dark:bg-[#0B1913] border border-[#9CAF88]/25 flex items-center justify-center text-[#153226] dark:text-[#C5EF45] group-hover:bg-[#9CAF88]/20 transition-colors">
                      <Icon className="w-7 h-7 text-[#153226] dark:text-[#C5EF45]" />
                    </div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#9CAF88]/15 text-[#153226] dark:text-[#C5EF45]">
                      {feature.highlight}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <div className="mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#9CAF88] block mb-1">
                      0{idx + 1}. {feature.subtitle}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#153226] dark:text-[#F7F5EF] tracking-tight">
                      {feature.title}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className="text-sm sm:text-base text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed mb-6 font-normal">
                    {feature.description}
                  </p>
                </div>

                {/* Bottom Metric Tags (Zero-pill clean metadata) */}
                <div className="pt-5 border-t border-[#9CAF88]/20">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[#5B6777] dark:text-[#9CAF88]">
                    {feature.metrics.map((metric, i) => (
                      <span key={i} className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#9CAF88]" />
                        <span>{metric}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Feature Bottom Callout */}
        <div className="mt-14 p-6 sm:p-8 bg-[#153226] rounded-2xl text-white flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#9CAF88]/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-[#9CAF88]" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-white">Tested and Calibrated Across 14 Agro-Climatic Zones</h4>
              <p className="text-sm text-white/80 mt-0.5">
                From the alluvial plains of the Indo-Gangetic basin to the black cotton soils of the Deccan plateau.
              </p>
            </div>
          </div>
          <a
            href="#how-it-works"
            className="px-5 py-2.5 bg-[#9CAF88] hover:bg-[#7A8E67] text-[#153226] font-bold text-sm rounded-xl transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <span>See How It Works</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

      </div>
    </section>
  );
};
