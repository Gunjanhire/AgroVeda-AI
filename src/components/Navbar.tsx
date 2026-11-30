import React, { useState, useEffect, useRef } from 'react';
import { Menu, X, Sun, Moon, Languages, Check, MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { FarmerDashboardButton } from './FarmerDashboardButton';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { useLocationContext } from '../context/LocationContext';
import { LANGUAGE_OPTIONS } from '../i18n/translations';

interface NavbarProps {
  onOpenGetStarted: () => void;
  onOpenLogin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenLogin }) => {
  const { isDark, toggleTheme } = useTheme();
  const { language, setLanguage, t, languageOption } = useLanguage();
  const { navLocationLabel, openLocationPicker } = useLocationContext();
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  const navItems = [
    { id: 'hero', label: t.nav.home, href: '#hero' },
    { id: 'about', label: t.nav.about, href: '#about' },
    { id: 'solutions', label: t.nav.solutions, href: '#solutions' },
    { id: 'technology', label: t.nav.technology, href: '#technology' },
    { id: 'how-it-works', label: t.nav.howItWorks, href: '#how-it-works' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 40);

      const allSections = [
        { id: 'hero', href: '#hero' },
        { id: 'about', href: '#about' },
        { id: 'solutions', href: '#solutions' },
        { id: 'technology', href: '#technology' },
        { id: 'how-it-works', href: '#how-it-works' },
        { id: 'contact', href: '#contact' },
      ];
      const offsets = allSections.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Infinity };
        const rect = el.getBoundingClientRect();
        return { id: item.id, top: Math.abs(rect.top - 140) };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0] && offsets[0].top < 600) {
        setActiveSection(offsets[0].id);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [langMenuOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setActiveSection(id);
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? 'bg-[#F7F5EF]/92 dark:bg-[#0B1913]/92 backdrop-blur-md border-b border-[#315B3B]/10 dark:border-[#9CAF88]/20 py-2.5 shadow-xs'
          : 'bg-transparent py-3.5 sm:py-4'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="flex items-center justify-between gap-2 xl:gap-3 min-w-0">
          {/* Zone 1: AgroVeda AI Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => handleNavClick(e, 'hero', '#hero')}
            className="flex items-center whitespace-nowrap shrink-0"
          >
            <span className="sm:hidden">
              <BrandLogo variant={isScrolled ? 'light' : 'hero'} size="sm" />
            </span>
            <span className="hidden sm:inline-flex">
              <BrandLogo variant={isScrolled ? 'light' : 'hero'} size="md" />
            </span>
          </a>

          {/* Zone 2: Centered Floating Blurred Glass Navigation Pill */}
          <nav
            aria-label="Primary navigation"
            className={`hidden xl:flex items-center gap-0.5 2xl:gap-1 rounded-full p-1 2xl:p-1.5 transition-all duration-300 shrink-0 ${
              isScrolled ? 'glass-pill-nav-scrolled' : 'glass-pill-nav'
            }`}
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id, item.href)}
                  className={`px-2.5 2xl:px-3.5 py-1.5 2xl:py-2 rounded-full text-xs 2xl:text-[13px] font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-white text-[#153226] font-semibold shadow-xs'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Dedicated Right Action Zone — Location + Language Switcher + Theme Toggle + Contact Us + Farmer Dashboard */}
          <div className="hidden xl:flex items-center gap-1.5 2xl:gap-2 shrink-0">
            {/* Interactive Navbar Location Indicator */}
            <button
              type="button"
              onClick={() => openLocationPicker()}
              data-testid="navbar-location-button"
              title={navLocationLabel || t.nav.pickLocationTitle}
              aria-label={navLocationLabel || t.nav.pickLocationTitle}
              className={`px-2.5 2xl:px-3 py-1.5 2xl:py-2 rounded-full transition-all duration-200 cursor-pointer shrink-0 border inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                isScrolled
                  ? 'text-[#153226] dark:text-[#F7F5EF] bg-white/80 dark:bg-[#142B20] hover:bg-[#315B3B]/10 dark:hover:bg-[#1E3F2E] border-[#315B3B]/20 dark:border-[#9CAF88]/25'
                  : 'text-white hover:text-[#C5EF45] bg-white/10 hover:bg-white/20 backdrop-blur-md border-white/25'
              }`}
            >
              <MapPin
                className={`w-3.5 h-3.5 shrink-0 ${
                  navLocationLabel ? 'text-[#E8412C]' : ''
                }`}
                aria-hidden="true"
              />
              <span className="truncate max-w-[92px] 2xl:max-w-[140px]">
                {navLocationLabel || t.nav.setLocation}
              </span>
            </button>

            {/* Desktop Language Dropdown */}
            <div className="relative" ref={langMenuRef}>
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                data-testid="navbar-language-toggle"
                aria-label={t.languageMeta.selectLanguageLabel}
                aria-expanded={langMenuOpen}
                title={t.languageMeta.selectLanguageLabel}
                className={`px-2 2xl:px-2.5 py-1.5 2xl:py-2 rounded-full transition-all duration-200 cursor-pointer shrink-0 border inline-flex items-center gap-1 text-xs font-bold ${
                  isScrolled
                    ? 'text-[#153226] dark:text-[#F7F5EF] bg-white/80 dark:bg-[#142B20] hover:bg-[#315B3B]/10 dark:hover:bg-[#1E3F2E] border-[#315B3B]/20 dark:border-[#9CAF88]/25'
                    : 'text-white hover:text-[#C5EF45] bg-white/10 hover:bg-white/20 backdrop-blur-md border-white/25'
                }`}
              >
                <Languages className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{languageOption.shortCode}</span>
              </button>

              {langMenuOpen && (
                <div
                  role="menu"
                  aria-label={t.languageMeta.selectLanguageLabel}
                  className="absolute right-0 mt-2 w-44 rounded-2xl bg-white dark:bg-[#142B20] border border-[#9CAF88]/35 shadow-xl py-1.5 z-50"
                >
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const selected = opt.code === language;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={selected}
                        data-testid={`navbar-lang-${opt.code}`}
                        onClick={() => {
                          setLanguage(opt.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#315B3B]/10 dark:bg-[#C5EF45]/15 text-[#153226] dark:text-[#C5EF45] font-bold'
                            : 'text-[#2D3748] dark:text-[#D5E0D6] hover:bg-[#F7F5EF] dark:hover:bg-[#1B3729]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{opt.nativeLabel}</span>
                          {opt.code !== 'en' && (
                            <span className="text-[10px] opacity-70">({opt.englishLabel})</span>
                          )}
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              data-testid="navbar-theme-toggle"
              aria-label={isDark ? t.nav.switchThemeLight : t.nav.switchThemeDark}
              title={isDark ? t.nav.switchThemeLight : t.nav.switchThemeDark}
              className={`p-2 2xl:p-2.5 rounded-full transition-all duration-200 cursor-pointer shrink-0 border ${
                isScrolled
                  ? 'text-[#153226] dark:text-[#F7F5EF] bg-white/80 dark:bg-[#142B20] hover:bg-[#315B3B]/10 dark:hover:bg-[#1E3F2E] border-[#315B3B]/20 dark:border-[#9CAF88]/25'
                  : 'text-white hover:text-[#C5EF45] bg-white/10 hover:bg-white/20 backdrop-blur-md border-white/25'
              }`}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 2xl:w-4 2xl:h-4 text-[#C5EF45]" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 2xl:w-4 2xl:h-4" aria-hidden="true" />
              )}
            </button>

            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, 'contact', '#contact')}
              className={`px-2.5 2xl:px-3.5 py-1.5 2xl:py-2 rounded-full text-xs 2xl:text-[13px] font-medium transition-all duration-200 whitespace-nowrap shrink-0 ${
                isScrolled
                  ? 'text-[#153226] dark:text-[#F7F5EF] hover:bg-[#315B3B]/10 dark:hover:bg-[#142B20] border border-[#315B3B]/20 dark:border-[#9CAF88]/25'
                  : 'text-white/95 hover:text-white bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/25'
              }`}
            >
              {t.nav.contact}
            </a>

            <span
              className={`hidden 2xl:block h-5 w-px shrink-0 ${
                isScrolled ? 'bg-[#315B3B]/20 dark:bg-[#9CAF88]/25' : 'bg-white/25'
              }`}
              aria-hidden="true"
            />

            <FarmerDashboardButton
              onClick={onOpenLogin}
              size="sm"
              className="2xl:px-5 2xl:py-2.5 2xl:text-sm"
            />
          </div>

          {/* Mobile & Tablet Action Bar (< xl): Location + Theme Toggle + Farmer Dashboard (sm+) + Menu Toggle */}
          <div className="flex xl:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openLocationPicker()}
              data-testid="mobile-navbar-location-button"
              aria-label={navLocationLabel || t.nav.pickLocationTitle}
              title={navLocationLabel || t.nav.pickLocationTitle}
              className={`px-2.5 py-2 rounded-full backdrop-blur-md border transition-colors cursor-pointer inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold max-w-[104px] sm:max-w-[150px] ${
                isScrolled
                  ? 'bg-white dark:bg-[#142B20] border-[#315B3B]/20 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF]'
                  : 'bg-white/15 border-white/25 text-white'
              }`}
            >
              <MapPin
                className={`w-3.5 h-3.5 shrink-0 ${
                  navLocationLabel ? 'text-[#E8412C]' : ''
                }`}
                aria-hidden="true"
              />
              <span className="truncate">
                {navLocationLabel || t.nav.setLocation}
              </span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              data-testid="mobile-navbar-theme-toggle"
              aria-label={isDark ? t.nav.switchThemeLight : t.nav.switchThemeDark}
              title={isDark ? t.nav.switchThemeLight : t.nav.switchThemeDark}
              className={`p-2 rounded-full backdrop-blur-md border transition-colors cursor-pointer ${
                isScrolled
                  ? 'bg-white dark:bg-[#142B20] border-[#315B3B]/20 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF]'
                  : 'bg-white/15 border-white/25 text-white'
              }`}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#C5EF45]" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <FarmerDashboardButton
              onClick={onOpenLogin}
              size="sm"
              className="hidden sm:inline-flex"
            />

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-full backdrop-blur-md border transition-colors cursor-pointer ${
                isScrolled
                  ? 'bg-white dark:bg-[#142B20] border-[#315B3B]/20 dark:border-[#9CAF88]/25 text-[#153226] dark:text-[#F7F5EF]'
                  : 'bg-white/15 border-white/25 text-white'
              }`}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden mt-2 mx-3 sm:mx-5 rounded-3xl bg-[#153226]/95 dark:bg-[#0B1913]/96 backdrop-blur-xl border border-white/15 px-4 py-5 shadow-2xl max-h-[calc(100vh-5rem)] overflow-y-auto">
          <div className="flex flex-col gap-2">
            {/* Prominent Farmer Dashboard primary mobile entry */}
            <div className="pb-3 mb-1 border-b border-white/15 space-y-2.5">
              <FarmerDashboardButton
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenLogin();
                }}
                size="md"
                fullWidth
              />
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openLocationPicker();
                }}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-[#C5EF45] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {navLocationLabel || t.nav.setLocation}
                  </span>
                </span>
                <span className="text-[11px] text-[#C5EF45] font-bold shrink-0">
                  Map / GPS
                </span>
              </button>
            </div>

            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id, item.href)}
                  className={`px-4 py-3 rounded-2xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-white text-[#153226]'
                      : 'text-white/90 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, 'contact', '#contact')}
              className={`px-4 py-3 rounded-2xl text-sm font-semibold transition-colors border border-white/20 text-center mt-1 ${
                activeSection === 'contact'
                  ? 'bg-white text-[#153226]'
                  : 'text-white/90 hover:bg-white/10 hover:text-white'
              }`}
            >
              {t.nav.contact}
            </a>

            {/* Mobile Language Selector */}
            <div className="pt-3 mt-2 border-t border-white/15">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9CAF88] mb-2 px-1">
                <Languages className="w-3.5 h-3.5 text-[#C5EF45]" />
                <span>{t.languageMeta.selectLanguageLabel}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {LANGUAGE_OPTIONS.map((opt) => {
                  const selected = opt.code === language;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => {
                        setLanguage(opt.code);
                        setMobileMenuOpen(false);
                      }}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#C5EF45] text-[#153226]'
                          : 'bg-white/10 text-white/90 hover:bg-white/20'
                      }`}
                    >
                      {opt.nativeLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
