import React from 'react';
import { ArrowUpRight, ArrowDown, Compass } from 'lucide-react';
import wheatHeroImg from '../assets/images/crop_wheat_ears_1794468292489.jpg';
import { FarmerDashboardButton } from './FarmerDashboardButton';
import { WheatBreezeLayers } from './WheatBreezeLayers';
import { useLanguage } from '../context/LanguageContext';

interface HeroProps {
  onOpenGetStarted: () => void;
  onExploreFeatures: () => void;
  onOpenLogin: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenGetStarted,
  onExploreFeatures,
  onOpenLogin,
}) => {
  const { t } = useLanguage();
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      className="relative min-h-[100svh] lg:h-[100dvh] lg:min-h-[560px] lg:max-h-[900px] flex flex-col justify-end overflow-hidden bg-[#153226]"
    >
      {/* Stationary Base Sky, Horizon & Wheat Field Photograph + Layered Wind Motion */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={wheatHeroImg}
          alt="Golden wheat stalks swaying beneath a bright open sky in an agricultural field"
          referrerPolicy="no-referrer"
          className="relative z-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />

        {/* Layered Middle-Ground & Foreground Swaying Wheat Stalks */}
        <WheatBreezeLayers />

        {/* Upper blue-sky atmospheric clarity tint for top navigation contrast */}
        <div className="absolute inset-x-0 top-0 z-[3] h-36 bg-gradient-to-b from-[#164C78]/50 via-[#1E5C8A]/20 to-transparent pointer-events-none" />

        {/* Natural deep forest green gradient overlay towards bottom/left for crisp text legibility */}
        <div className="absolute inset-0 z-[3] bg-gradient-to-t from-[#153226] via-[#315B3B]/60 to-transparent pointer-events-none" />
        <div className="absolute inset-0 z-[3] bg-gradient-to-r from-[#153226]/82 via-[#153226]/32 to-transparent pointer-events-none" />
      </div>

      {/* Foreground Content Container */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-4 sm:pb-6">
        <div className="max-w-2xl pb-5 sm:pb-8 lg:pb-10">
          {/* Editorial Hero Headline */}
          <h1 className="text-[clamp(2.1rem,4.3vw,4rem)] font-bold text-white tracking-tight leading-[1.08] mb-3 sm:mb-4 text-balance">
            {t.hero.headlineStart}{' '}
            <span className="font-serif italic font-normal text-[#F7F5EF] block sm:inline">
              {t.hero.headlineAccent}
            </span>
          </h1>

          {/* Supporting Copy */}
          <p className="text-sm sm:text-base lg:text-lg text-white/90 leading-relaxed max-w-xl mb-5 sm:mb-7 font-normal">
            {t.hero.description}
          </p>

          {/* Primary Lime CTA & Secondary Frosted Glass CTA */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onExploreFeatures}
              className="px-5 sm:px-6 py-3 rounded-full bg-[#C5EF45] hover:bg-[#B4DF32] active:scale-[0.98] text-[#153226] font-bold text-sm shadow-lg transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span>{t.hero.exploreSolutions}</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="px-5 sm:px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/45 text-white font-semibold text-sm transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#C5EF45]" />
              <span>{t.hero.discoverAgroveda}</span>
            </button>
          </div>
        </div>

        {/* Bottom Architectural Hairline Rail */}
        <div className="pt-3.5 sm:pt-4 border-t border-white/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={() => scrollToSection('about')}
            className="inline-flex items-center gap-2 text-white/85 hover:text-[#C5EF45] font-semibold tracking-widest uppercase transition-colors cursor-pointer"
          >
            <span>{t.hero.scroll}</span>
            <ArrowDown className="w-3.5 h-3.5" />
          </button>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-white/90">
            <button
              type="button"
              onClick={onOpenGetStarted}
              className="hover:text-[#C5EF45] font-medium transition-colors cursor-pointer"
            >
              {t.brand.quickFarmSetup}
            </button>
            <span className="text-white/30" aria-hidden="true">·</span>
            <FarmerDashboardButton onClick={onOpenLogin} size="sm" />
          </div>
        </div>
      </div>
    </section>
  );
};
