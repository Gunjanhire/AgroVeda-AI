import React, { useEffect, useRef, useState } from 'react';
import {
  ScanSearch,
  Sprout,
  FlaskConical,
  CloudSun,
  Lightbulb,
  ArrowUpRight,
} from 'lucide-react';
import plantCareImg from '../assets/images/auth_farmer_working_1794468002349.jpg';
import mustardImg from '../assets/images/crop_mustard_yellow_1794468293856.jpg';
import soilImg from '../assets/images/agri_soil_health_1794467372203.jpg';
import canopyImg from '../assets/images/agri_crop_canopy_1794467372593.jpg';
import harvestImg from '../assets/images/agri_golden_harvest_1794467373121.jpg';
import { useLanguage } from '../context/LanguageContext';

interface SolutionsSectionProps {
  onOpenDashboardOrLogin: () => void;
  onOpenQuickSetup: () => void;
}

interface SolutionCardItem {
  index: string;
  id: string;
  title: string;
  category: string;
  availability: string;
  description: string;
  image: string;
  imageAlt: string;
  icon: React.ElementType;
  colSpanClass: string;
  imageHeightClass: string;
  action: () => void;
}

export const SolutionsSection: React.FC<SolutionsSectionProps> = ({
  onOpenDashboardOrLogin,
  onOpenQuickSetup,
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

  const scrollToTechnology = () => {
    const el = document.getElementById('technology');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const cardConfigs = [
    {
      index: '01',
      image: plantCareImg,
      imageAlt: 'Farmer closely inspecting vibrant green crop leaves in terraced farmland',
      icon: ScanSearch,
      colSpanClass: 'md:col-span-1 lg:col-span-6',
      imageHeightClass: 'h-64 sm:h-72',
      action: scrollToTechnology,
    },
    {
      index: '02',
      image: mustardImg,
      imageAlt: 'Flowering yellow mustard crop field under open daylight',
      icon: Sprout,
      colSpanClass: 'md:col-span-1 lg:col-span-6',
      imageHeightClass: 'h-64 sm:h-72',
      action: onOpenQuickSetup,
    },
    {
      index: '03',
      image: soilImg,
      imageAlt: 'Farmer hands holding dark nutrient-rich soil with a young green sprout',
      icon: FlaskConical,
      colSpanClass: 'md:col-span-1 lg:col-span-4',
      imageHeightClass: 'h-56 sm:h-60',
      action: onOpenDashboardOrLogin,
    },
    {
      index: '04',
      image: canopyImg,
      imageAlt: 'Aerial view of green irrigated farmland beneath a clear blue sky',
      icon: CloudSun,
      colSpanClass: 'md:col-span-1 lg:col-span-4',
      imageHeightClass: 'h-56 sm:h-60',
      action: onOpenDashboardOrLogin,
    },
    {
      index: '05',
      image: harvestImg,
      imageAlt: 'Golden grain harvest across rural fields at dusk',
      icon: Lightbulb,
      colSpanClass: 'md:col-span-2 lg:col-span-4',
      imageHeightClass: 'h-56 sm:h-60',
      action: scrollToTechnology,
    },
  ];

  const solutions: SolutionCardItem[] = t.solutions.items.map((item, idx) => ({
    ...item,
    ...cardConfigs[idx],
  }));

  return (
    <section
      id="solutions"
      ref={sectionRef}
      className="py-24 lg:py-28 bg-white dark:bg-[#0F221A] border-y border-[#315B3B]/10 dark:border-[#9CAF88]/15 relative transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Heading */}
        <div
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 transition-[opacity,transform] duration-500 ease-out ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}
        >
          <div className="max-w-2xl">
            <span className="text-xs font-bold tracking-[0.18em] uppercase text-[#315B3B] dark:text-[#C5EF45] block mb-3">
              {t.solutions.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#153226] dark:text-[#F7F5EF] tracking-tight leading-[1.12] text-balance">
              {t.solutions.headingStart}{' '}
              <span className="font-serif italic font-normal text-[#315B3B] dark:text-[#9CAF88]">
                {t.solutions.headingAccent}
              </span>
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#5B6777] dark:text-[#D5E0D6]/85 max-w-md leading-relaxed">
            {t.solutions.subheading}
          </p>
        </div>

        {/* 5-Card Editorial Grid (2 Large Featured + 3 Balanced Modules) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-7">
          {solutions.map((solution, idx) => {
            const Icon = solution.icon;
            const delayStyle = revealed ? { transitionDelay: `${Math.min(idx * 75, 300)}ms` } : undefined;

            return (
              <article
                key={solution.id}
                id={solution.id}
                style={delayStyle}
                className={`${solution.colSpanClass} group bg-[#F7F5EF] dark:bg-[#142B20] rounded-3xl overflow-hidden border border-[#9CAF88]/30 dark:border-[#9CAF88]/20 card-soft-shadow card-hover-shadow flex flex-col justify-between transition-[opacity,transform] duration-500 ease-out ${
                  revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                }`}
              >
                {/* Authentic Agricultural Photography Frame */}
                <div className={`relative ${solution.imageHeightClass} overflow-hidden bg-[#153226]`}>
                  <img
                    src={solution.image}
                    alt={solution.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Subtle Dark Forest Scrim for Legibility */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#153226]/90 via-[#153226]/25 to-transparent pointer-events-none" />

                  {/* Top Quiet Index & Icon */}
                  <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold tracking-wide text-white/90">
                      {solution.index} <span aria-hidden="true">·</span> {solution.category}
                    </span>
                    <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shrink-0">
                      <Icon className="w-4 h-4 text-[#9CAF88]" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Card Title Anchored Over Scrim */}
                  <div className="absolute bottom-5 left-6 right-6">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
                      {solution.title}
                    </h3>
                  </div>
                </div>

                {/* Card Copy & Explore Link */}
                <div className="p-6 sm:p-7 flex flex-col justify-between flex-1">
                  <p className="text-sm sm:text-base text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed mb-6">
                    {solution.description}
                  </p>

                  <div className="pt-4 border-t border-[#315B3B]/12 dark:border-[#9CAF88]/20 flex items-center justify-between gap-4">
                    <span className="text-xs font-medium text-[#5B6777] dark:text-[#9CAF88]">
                      {solution.availability}
                    </span>

                    <button
                      type="button"
                      onClick={solution.action}
                      className="group/link inline-flex items-center gap-1.5 text-sm font-bold text-[#315B3B] dark:text-[#C5EF45] hover:text-[#153226] dark:hover:text-[#D2F65A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315B3B]"
                    >
                      <span className="underline-offset-4 group-hover/link:underline">
                        {t.solutions.exploreSolution}
                      </span>
                      <ArrowUpRight
                        className="w-4 h-4 text-[#315B3B] dark:text-[#C5EF45] transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
