import React, { useState } from 'react';
import { ArrowUpRight, Sprout, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useLanguage } from '../context/LanguageContext';

interface FooterProps {
  onOpenDashboard?: () => void;
  onOpenLogin?: () => void;
  onOpenRegister?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenDashboard,
  onOpenLogin,
  onOpenRegister,
}) => {
  const { t } = useLanguage();
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, selector: string) => {
    e.preventDefault();
    const element = document.querySelector(selector);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const quickLinks = [
    { label: t.nav.home, href: '#hero' },
    { label: t.nav.about, href: '#about' },
    { label: t.nav.solutions, href: '#solutions' },
    { label: t.nav.howItWorks, href: '#how-it-works' },
    { label: t.nav.contact, href: '#contact' },
  ];

  const solutionLinks = t.footer.solutionLinks;

  return (
    <footer className="bg-[#153226] dark:bg-[#07110C] text-white pt-16 sm:pt-20 pb-12 border-t border-[#9CAF88]/20 relative transition-colors">
      {/* Subtle Top Forest-to-Lime/Tomato Precision Accent Strip */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#9CAF88]/40 to-transparent"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 4-Column Multi-Column Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-14 border-b border-[#9CAF88]/20">
          {/* COLUMN 1 — BRAND */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-5 pr-0 lg:pr-6">
            <a
              href="#hero"
              onClick={(e) => handleSectionClick(e, '#hero')}
              className="inline-block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C5EF45] rounded-lg"
            >
              <BrandLogo variant="dark" size="md" />
            </a>

            <p className="text-sm font-semibold tracking-wide text-[#C5EF45]">
              {t.brand.tagline}
            </p>

            <p className="text-sm text-[#F7F5EF]/75 leading-relaxed max-w-sm">
              {t.footer.description}
            </p>

            <div className="pt-1 flex items-center gap-2 text-xs text-[#9CAF88]">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#E8412C]" />
              <span>{t.footer.builtFor}</span>
            </div>
          </div>

          {/* COLUMN 2 — QUICK LINKS */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9CAF88]">
              {t.footer.quickLinks}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => handleSectionClick(e, link.href)}
                    className="text-[#F7F5EF]/80 hover:text-[#C5EF45] transition-colors inline-block py-0.5"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 3 — AI SOLUTIONS */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9CAF88]">
              {t.footer.aiSolutions}
            </h3>
            <ul className="space-y-2.5 text-sm">
              {solutionLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleSectionClick(e, link.href)}
                    className="text-[#F7F5EF]/80 hover:text-[#C5EF45] transition-colors inline-block py-0.5"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* COLUMN 4 — GET STARTED */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#9CAF88]">
              {t.footer.getStarted}
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="#dashboard"
                  onClick={(e) => {
                    if (onOpenDashboard) {
                      e.preventDefault();
                      onOpenDashboard();
                    }
                  }}
                  className="group inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#C5EF45] hover:bg-[#D2F65A] text-[#153226] text-xs font-extrabold tracking-tight shadow-[0_0_20px_rgba(197,239,69,0.3)] hover:shadow-[0_0_28px_rgba(197,239,69,0.5)] hover:-translate-y-0.5 transition-all whitespace-nowrap shrink-0"
                >
                  <Sprout className="w-3.5 h-3.5 text-[#153226]" aria-hidden="true" />
                  <span>{t.brand.farmerDashboard}</span>
                  <ArrowUpRight
                    className="w-3.5 h-3.5 text-[#153226] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              </li>
              <li>
                <a
                  href="#register"
                  onClick={(e) => {
                    if (onOpenRegister) {
                      e.preventDefault();
                      onOpenRegister();
                    }
                  }}
                  className="text-[#F7F5EF]/85 hover:text-[#C5EF45] transition-colors inline-flex items-center gap-1.5 font-medium py-0.5"
                >
                  <span>{t.footer.createAccount}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#9CAF88]" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href="#login"
                  onClick={(e) => {
                    if (onOpenLogin) {
                      e.preventDefault();
                      onOpenLogin();
                    }
                  }}
                  className="text-[#F7F5EF]/85 hover:text-[#C5EF45] transition-colors inline-flex items-center gap-1.5 font-medium py-0.5"
                >
                  <span>{t.footer.signIn}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#9CAF88]" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* FOOTER BOTTOM */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9CAF88]/85">
          <p>{t.footer.copyright}</p>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-[#F7F5EF] transition-colors cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
            >
              {t.footer.privacyPolicy}
            </button>
            <span aria-hidden="true" className="text-[#9CAF88]/35">
              /
            </span>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-[#F7F5EF] transition-colors cursor-pointer py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5EF45]"
            >
              {t.footer.termsConditions}
            </button>
          </div>
        </div>
      </div>

      {/* Inline Legal Summary Modal (No Fake Routes Needed) */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#153226]/70 backdrop-blur-sm"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-[#F7F5EF] dark:bg-[#0B1913] text-[#153226] dark:text-[#F7F5EF] p-6 sm:p-8 shadow-2xl border border-[#9CAF88]/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-xs font-bold tracking-[0.16em] uppercase text-[#315B3B] dark:text-[#C5EF45] block mb-1">
                  AgroVeda AI
                </span>
                <h3 id="legal-modal-title" className="text-xl font-extrabold text-[#153226] dark:text-[#F7F5EF]">
                  {legalModal === 'privacy' ? t.footer.privacyPolicy : t.footer.termsConditions}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close legal summary"
                className="w-9 h-9 rounded-full bg-white dark:bg-[#142B20] border border-[#9CAF88]/40 flex items-center justify-center text-[#153226] dark:text-[#F7F5EF] hover:bg-[#315B3B] dark:hover:bg-[#C5EF45] hover:text-white dark:hover:text-[#153226] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {legalModal === 'privacy' ? (
              <div className="space-y-3 text-sm text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">
                {t.footer.privacyParagraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            ) : (
              <div className="space-y-3 text-sm text-[#2D3748] dark:text-[#D5E0D6] leading-relaxed">
                {t.footer.termsParagraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-[#9CAF88]/30 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-5 py-2.5 rounded-full bg-[#315B3B] hover:bg-[#153226] dark:bg-[#C5EF45] dark:hover:bg-[#D2F65A] text-white dark:text-[#153226] text-xs font-bold transition-colors cursor-pointer"
              >
                {t.footer.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
