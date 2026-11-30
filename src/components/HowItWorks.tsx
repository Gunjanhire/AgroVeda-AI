import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Sparkles, Compass, Sprout, ArrowUpRight } from 'lucide-react';
import stepProfileImg from '../assets/images/hero_indian_farmer_1794467372401.jpg';
import stepInsightsImg from '../assets/images/agri_soil_health_1794467372203.jpg';
import stepDecisionsImg from '../assets/images/agri_golden_harvest_1794467373121.jpg';
import { useLanguage } from '../context/LanguageContext';

interface HowItWorksProps {
  onOpenGetStarted: () => void;
  onOpenLogin: () => void;
}

interface JourneyStep {
  stepNumber: string;
  label: string;
  subtitle: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  icon: React.ElementType;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({
  onOpenGetStarted,
  onOpenLogin,
}) => {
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

  const stepVisuals = [
    {
      image: stepProfileImg,
      imageAlt: 'Farmer standing in a lush green crop field inspecting young stalks',
      icon: MapPin,
    },
    {
      image: stepInsightsImg,
      imageAlt: 'Hands cradling rich dark soil with a healthy young green sprout',
      icon: Sparkles,
    },
    {
      image: stepDecisionsImg,
      imageAlt: 'Golden grain crops glowing in warm sunset light at harvest time',
      icon: Compass,
    },
  ];

  const steps: JourneyStep[] = t.howItWorks.steps.map((s, idx) => ({
    ...s,
    ...stepVisuals[idx],
  }));

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="py-24 lg:py-28 bg-[#F7F5EF] dark:bg-[#0B1913] relative overflow-hidden transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Editorial Section Heading */}
        <div
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 lg:mb-16 transition-[opacity,transform] duration-500 ease-out ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-[0.18em] uppercase text-[#315B3B] dark:text-[#C5EF45] block mb-3">
              {t.howItWorks.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight leading-[1.12] text-balance">
              {t.howItWorks.headingStart}{' '}
              <span className="font-serif italic font-normal text-[#315B3B] dark:text-[#9CAF88]">
                {t.howItWorks.headingAccent}
              </span>
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#5B6777] dark:text-[#D5E0D6]/85 max-w-md leading-relaxed">
            {t.howItWorks.subheading}
          </p>
        </div>

        {/* Desktop Connected Step Track */}
        <div
          aria-hidden="true"
          className={`hidden lg:grid grid-cols-3 gap-8 items-center mb-6 px-4 transition-[opacity,transform] duration-500 ease-out ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          }`}
        >
          {steps.map((step, idx) => (
            <div key={step.label} className="relative flex items-center">
              {/* Left connecting line segment */}
              {idx > 0 && (
                <div className="absolute right-1/2 left-[-1rem] top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-[#9CAF88]/40 via-[#315B3B]/35 to-[#9CAF88]/60 pointer-events-none" />
              )}
              {/* Right connecting line segment */}
              {idx < steps.length - 1 && (
                <div className="absolute left-1/2 right-[-1rem] top-1/2 -translate-y-1/2 h-px bg-gradient-to-r from-[#9CAF88]/60 via-[#315B3B]/35 to-[#9CAF88]/40 pointer-events-none" />
              )}

              {/* Step Node Pill */}
              <div className="relative z-10 inline-flex items-center gap-2.5 bg-[#F7F5EF] dark:bg-[#0B1913] pr-4">
                <span className="w-9 h-9 rounded-full bg-[#153226] dark:bg-[#1E3F2E] text-[#C5EF45] font-extrabold text-xs tracking-wider flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(21,50,38,0.28)] ring-4 ring-[#F7F5EF] dark:ring-[#0B1913] tabular-nums">
                  {step.stepNumber}
                </span>
                <span className="text-xs font-bold tracking-[0.16em] uppercase text-[#315B3B] dark:text-[#C5EF45]">
                  {step.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Three Connected Step Cards */}
        <div className="relative grid grid-cols-1 lg:grid-cols-3 gap-7 lg:gap-8">
          {/* Mobile Vertical Connecting Line */}
          <div
            aria-hidden="true"
            className="lg:hidden absolute left-7 top-12 bottom-12 w-px bg-gradient-to-b from-[#9CAF88]/60 via-[#315B3B]/35 to-[#9CAF88]/60 pointer-events-none"
          />

          {steps.map((step, idx) => {
            const Icon = step.icon;
            const delayStyle = revealed
              ? { transitionDelay: `${Math.min(idx * 90, 270)}ms` }
              : undefined;

            return (
              <article
                key={step.label}
                style={delayStyle}
                className={`group relative bg-white dark:bg-[#142B20] rounded-3xl p-5 sm:p-6 border border-[#9CAF88]/30 dark:border-[#9CAF88]/20 card-soft-shadow card-hover-shadow flex flex-col transition-[opacity,transform] duration-500 ease-out ${
                  revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                }`}
              >
                {/* Mobile Step Indicator Row */}
                <div className="flex lg:hidden items-center justify-between gap-3 mb-4">
                  <div className="inline-flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-[#153226] dark:bg-[#1E3F2E] text-[#C5EF45] font-extrabold text-xs flex items-center justify-center tabular-nums">
                      {step.stepNumber}
                    </span>
                    <span className="text-xs font-bold tracking-[0.15em] uppercase text-[#315B3B] dark:text-[#C5EF45]">
                      {step.label}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-[#7A8E67] dark:text-[#9CAF88]">
                    {step.subtitle}
                  </span>
                </div>

                {/* Editorial Agricultural Photograph Frame */}
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#153226] mb-6">
                  <img
                    src={step.image}
                    alt={step.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#153226]/75 via-[#153226]/10 to-transparent pointer-events-none" />

                  {/* Quiet Top Right Icon + Bottom Left Metadata */}
                  <div className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#153226]/70 backdrop-blur-md border border-white/20 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#C5EF45]" aria-hidden="true" />
                  </div>

                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold tracking-[0.14em] uppercase text-[#C5EF45]">
                      {step.label}
                    </span>
                    <span className="text-xs font-medium text-white/90">
                      {step.subtitle}
                    </span>
                  </div>
                </div>

                {/* Step Copy */}
                <div className="flex flex-col flex-1 px-1 pb-1">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight leading-snug mb-3">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed flex-1">
                    {step.description}
                  </p>

                  {/* Subtle Lime-Tinted Accent Rule at Card Base */}
                  <div className="mt-6 pt-4 border-t border-[#315B3B]/10 dark:border-[#9CAF88]/20 flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-wide text-[#7A8E67] dark:text-[#9CAF88]">
                      {t.howItWorks.journeyLabel} · {step.stepNumber} / 03
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-8 rounded-full bg-[#9CAF88]/35 group-hover:bg-[#C5EF45] group-hover:w-12 transition-all duration-300"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Prominent Bottom Action Strip */}
        <div
          className={`mt-14 rounded-3xl bg-[#153226] text-white p-7 sm:p-9 lg:p-10 shadow-[0_24px_48px_-16px_rgba(21,50,38,0.28)] border border-[#315B3B]/40 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-7 transition-[opacity,transform] duration-500 ease-out ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="max-w-xl">
            <span className="text-xs font-bold tracking-[0.18em] uppercase text-[#C5EF45] block mb-2">
              {t.howItWorks.bannerEyebrow}
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-snug">
              {t.howItWorks.bannerTitle}
            </h3>
            <p className="text-sm sm:text-base text-[#9CAF88] mt-2 leading-relaxed">
              {t.howItWorks.bannerDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3.5 shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={onOpenGetStarted}
              className="px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {t.brand.quickFarmSetup}
            </button>

            <a
              href="#dashboard"
              onClick={(e) => {
                e.preventDefault();
                onOpenLogin();
              }}
              className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-sm sm:text-base font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer select-none border border-[#B2DE2F] shadow-[0_0_26px_rgba(197,239,69,0.42),0_10px_24px_-4px_rgba(0,0,0,0.28)] hover:shadow-[0_0_36px_rgba(197,239,69,0.72),0_14px_28px_-4px_rgba(0,0,0,0.34)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
            >
              <Sprout className="w-5 h-5 text-[#153226] shrink-0" aria-hidden="true" />
              <span>{t.brand.exploreFarmerDashboard}</span>
              <ArrowUpRight
                className="w-5 h-5 text-[#153226] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
