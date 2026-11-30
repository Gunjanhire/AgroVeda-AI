import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Compass, Sprout } from 'lucide-react';
import { BrandMark } from './BrandLogo';
import indianFarmerImg from '../assets/images/about_indian_farmer_1794554553678.jpg';
import soilDetailImg from '../assets/images/agri_soil_health_1794467372203.jpg';
import { useLanguage } from '../context/LanguageContext';

export const About: React.FC = () => {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (revealed || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [revealed]);

  const scrollToSolutions = () => {
    const el = document.getElementById('solutions');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="about"
      ref={sectionRef}
      className="py-24 lg:py-32 bg-[#F7F5EF] dark:bg-[#0B1913] relative overflow-hidden transition-colors duration-200"
    >
      {/* Subtle Sage Architectural Backdrop Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#9CAF88]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#9CAF88]/10 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Authentic Indian Farmer Photography with Overlapping Detail Frame */}
          <div
            className={`lg:col-span-6 transition-[opacity,transform] duration-600 ease-out ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            <div className="relative pb-8 sm:pb-12 sm:pr-8">
              {/* Subtle Sage Green Offset Decorative Frame */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute top-6 left-6 right-2 bottom-4 rounded-3xl border border-[#9CAF88]/55 bg-[#9CAF88]/12 pointer-events-none"
              />

              {/* Primary Photograph */}
              <div className="group relative rounded-3xl overflow-hidden border border-[#9CAF88]/40 bg-[#153226] shadow-[0_24px_48px_-16px_rgba(21,50,38,0.22)] aspect-[4/5] sm:aspect-[4/4.6]">
                <img
                  src={indianFarmerImg}
                  alt="Indian farmer tending lush green crops in a sunlit agricultural field"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#153226]/70 via-[#153226]/10 to-transparent pointer-events-none" />

                {/* Subtle Editorial Caption Anchored at Bottom Left */}
                <div className="absolute bottom-5 left-5 right-5 sm:right-48 text-white">
                  <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#C5EF45] block mb-1">
                    AgroVeda AI
                  </span>
                  <p className="text-sm sm:text-base font-medium text-white/95 leading-snug">
                    {t.about.imageCaption}
                  </p>
                </div>
              </div>

              {/* Overlapping Secondary Soil & Sprout Detail Frame */}
              <div className="hidden sm:block absolute bottom-0 right-0 w-48 md:w-56 rounded-2xl p-2 bg-[#F7F5EF] dark:bg-[#142B20] border border-[#9CAF88]/45 dark:border-[#9CAF88]/30 shadow-[0_20px_40px_-14px_rgba(21,50,38,0.28)]">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-[#153226]">
                  <img
                    src={soilDetailImg}
                    alt="Farmer hands cradling rich soil with a young green sprout"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#153226]/75 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute bottom-2.5 left-3 right-3 text-[11px] font-semibold tracking-wide text-white">
                    {t.about.soilStewardship}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Brand Mark, Heading, Description, Mission & Vision */}
          <div
            style={revealed ? { transitionDelay: '100ms' } : undefined}
            className={`lg:col-span-6 flex flex-col justify-center transition-[opacity,transform] duration-600 ease-out ${
              revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {/* Small AgroVeda AI Brand Mark + Section Eyebrow */}
            <div className="flex items-center gap-3 mb-5">
              <BrandMark variant="light" size="sm" />
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold tracking-[0.18em] uppercase text-[#315B3B] dark:text-[#C5EF45]">
                  {t.about.eyebrow}
                </span>
                <span aria-hidden="true" className="w-8 h-px bg-[#9CAF88]" />
              </div>
            </div>

            {/* Forest Green Editorial Heading */}
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight leading-[1.12] mb-6 text-balance">
              {t.about.headingStart}{' '}
              <span className="font-serif italic font-normal text-[#315B3B] dark:text-[#9CAF88]">
                {t.about.headingAccent}
              </span>
            </h2>

            {/* Lead Description */}
            <p className="text-base sm:text-lg text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed mb-9 max-w-xl">
              {t.about.lead}
            </p>

            {/* Our Mission & Our Vision — Spacious Editorial Blocks with Hairline Sage Dividers */}
            <div className="border-y border-[#9CAF88]/45 dark:border-[#9CAF88]/25 divide-y divide-[#9CAF88]/35 dark:divide-[#9CAF88]/20 mb-9">
              {/* Our Mission */}
              <div className="py-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/40 dark:border-[#9CAF88]/30 flex items-center justify-center shrink-0 text-[#315B3B] dark:text-[#C5EF45] mt-0.5">
                  <Sprout className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xs font-bold tracking-[0.16em] uppercase text-[#315B3B] dark:text-[#C5EF45] mb-2">
                    {t.about.missionTitle}
                  </h3>
                  <p className="text-sm sm:text-base text-[#153226]/90 dark:text-[#D5E0D6] leading-relaxed">
                    {t.about.missionDesc}
                  </p>
                </div>
              </div>

              {/* Our Vision */}
              <div className="py-6 flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/40 dark:border-[#9CAF88]/30 flex items-center justify-center shrink-0 text-[#315B3B] dark:text-[#C5EF45] mt-0.5">
                  <Compass className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-xs font-bold tracking-[0.16em] uppercase text-[#315B3B] dark:text-[#C5EF45] mb-2">
                    {t.about.visionTitle}
                  </h3>
                  <p className="text-sm sm:text-base text-[#153226]/90 dark:text-[#D5E0D6] leading-relaxed">
                    {t.about.visionDesc}
                  </p>
                </div>
              </div>
            </div>

            {/* Quiet Primary Editorial Action */}
            <div>
              <button
                type="button"
                onClick={scrollToSolutions}
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#315B3B] hover:bg-[#153226] dark:bg-[#1E442F] dark:hover:bg-[#27553B] dark:border dark:border-[#9CAF88]/30 text-white text-sm font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315B3B]"
              >
                <span>{t.about.cta}</span>
                <ArrowUpRight
                  className="w-4 h-4 text-[#C5EF45] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
