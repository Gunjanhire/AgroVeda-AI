import React from 'react';
import { Sprout, ArrowUpRight, ArrowRight } from 'lucide-react';
import fieldBackdropImg from '../assets/images/agri_crop_canopy_1794467372593.jpg';
import { useLanguage } from '../context/LanguageContext';

interface FinalCtaSectionProps {
  onOpenDashboardOrLogin: () => void;
  onDiscoverSolutions: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  onOpenDashboardOrLogin,
  onDiscoverSolutions,
}) => {
  const { t } = useLanguage();
  return (
    <section
      id="final-cta"
      className="py-16 sm:py-20 lg:py-24 bg-[#F7F5EF] dark:bg-[#0B1913] relative transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] sm:rounded-[2.5rem] bg-[#315B3B] text-white px-6 py-14 sm:px-12 sm:py-20 lg:px-16 lg:py-24 shadow-[0_28px_60px_-18px_rgba(21,50,38,0.34)] border border-[#9CAF88]/25">
          {/* Subtle Agricultural Field Background Photography */}
          <img
            src={fieldBackdropImg}
            alt="Lush green agricultural crop field under daylight"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-25 mix-blend-luminosity pointer-events-none select-none"
          />

          {/* Soft Forest Green Gradient Overlay for Typographic Contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#153226]/92 via-[#315B3B]/88 to-[#153226]/95 pointer-events-none"
          />

          {/* Subtle Ambient Radial Highlight */}
          <div
            aria-hidden="true"
            className="absolute -top-28 -right-28 w-96 h-96 rounded-full bg-[#C5EF45]/10 blur-3xl pointer-events-none"
          />

          {/* Subtle Decorative Botanical Leaf Linework */}
          <svg
            aria-hidden="true"
            viewBox="0 0 260 260"
            fill="none"
            className="hidden md:block absolute -right-10 -bottom-12 w-72 h-72 text-[#9CAF88]/18 pointer-events-none"
          >
            <path
              d="M36 224C44 128 112 56 218 44C212 146 144 218 48 224"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M32 232C88 176 142 120 202 68"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
            <path
              d="M92 174C108 156 126 150 148 152"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M128 138C144 120 164 114 184 116"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 180 180"
            fill="none"
            className="hidden lg:block absolute -left-8 -top-10 w-48 h-48 text-[#C5EF45]/12 pointer-events-none"
          >
            <path
              d="M24 148C30 86 74 38 148 28C144 96 98 142 32 148"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Centered Editorial Content */}
          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2.5 mb-5">
              <span aria-hidden="true" className="w-6 h-px bg-[#9CAF88]/60" />
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#C5EF45]">
                {t.finalCta.eyebrow}
              </span>
              <span aria-hidden="true" className="w-6 h-px bg-[#9CAF88]/60" />
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl xl:text-[3.25rem] font-extrabold text-white tracking-tight leading-[1.12] text-balance">
              {t.finalCta.headingStart}{' '}
              <span className="font-serif italic font-normal text-[#C5EF45]">
                {t.finalCta.headingAccent}
              </span>
            </h2>

            <p className="mt-5 text-base sm:text-lg text-[#F7F5EF]/85 max-w-2xl mx-auto leading-relaxed">
              {t.finalCta.description}
            </p>

            {/* Primary Dominant Lime CTA + Secondary Text Link */}
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7">
              <a
                href="#dashboard"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenDashboardOrLogin();
                }}
                className="group inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-base font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer select-none border border-[#B2DE2F] shadow-[0_0_32px_rgba(197,239,69,0.48),0_12px_28px_-6px_rgba(0,0,0,0.35)] hover:shadow-[0_0_44px_rgba(197,239,69,0.75),0_16px_32px_-6px_rgba(0,0,0,0.42)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
              >
                <Sprout className="w-5 h-5 text-[#153226] shrink-0" aria-hidden="true" />
                <span>{t.brand.exploreFarmerDashboard}</span>
                <ArrowUpRight
                  className="w-5 h-5 text-[#153226] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#solutions"
                onClick={(e) => {
                  e.preventDefault();
                  onDiscoverSolutions();
                }}
                className="group inline-flex items-center gap-2 text-sm sm:text-base font-semibold text-white/95 hover:text-[#C5EF45] transition-colors whitespace-nowrap shrink-0 py-2 px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
              >
                <span className="underline underline-offset-4 decoration-[#9CAF88]/60 group-hover:decoration-[#C5EF45]">
                  {t.finalCta.discoverSolutions}
                </span>
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
