import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Languages, X } from 'lucide-react';
import {
  AppLanguage,
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  TranslationBundle,
} from '../i18n/translations';

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: TranslationBundle;
  languageOption: (typeof LANGUAGE_OPTIONS)[number];
}

const STORAGE_KEY = 'agroveda_language';

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

function getInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'hi' || stored === 'mr') {
      return stored;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(getInitialLanguage);
  const [popupLanguage, setPopupLanguage] = useState<AppLanguage | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore storage errors
    }
  }, [language]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const setLanguage = (next: AppLanguage) => {
    const changed = next !== language;
    setLanguageState(next);

    if (changed) {
      setPopupLanguage(next);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setPopupLanguage(null);
        timerRef.current = null;
      }, 4500);
    }
  };

  const t = TRANSLATIONS[language];
  const languageOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) || LANGUAGE_OPTIONS[0];

  const popupBundle = popupLanguage ? TRANSLATIONS[popupLanguage] : null;
  const popupOpt = popupLanguage
    ? LANGUAGE_OPTIONS.find((opt) => opt.code === popupLanguage)
    : null;

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        languageOption,
      }}
    >
      {children}

      {/* Global Pop Message Notification on Language Change */}
      {popupBundle && popupOpt && (
        <div
          role="status"
          aria-live="polite"
          data-testid="language-change-popup"
          className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-[100] max-w-sm w-[calc(100vw-2.5rem)] animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          <div className="rounded-2xl bg-[#153226]/96 dark:bg-[#142B20]/98 backdrop-blur-xl text-white border border-[#C5EF45]/45 shadow-[0_20px_48px_-12px_rgba(13,32,24,0.6)] p-4 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#C5EF45] text-[#153226] flex items-center justify-center shrink-0 shadow-xs">
              <Languages className="w-5 h-5" aria-hidden="true" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-[#C5EF45] shrink-0"
                  aria-hidden="true"
                />
                <p className="text-sm font-extrabold text-white tracking-tight leading-snug">
                  {popupBundle.languageMeta.popupTitle}
                </p>
              </div>
              <p className="text-xs text-[#F7F5EF]/85 mt-1 leading-relaxed">
                {popupBundle.languageMeta.popupDescription}
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-[#C5EF45]">
                <span>{popupOpt.nativeLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{popupOpt.englishLabel}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setPopupLanguage(null);
                if (timerRef.current !== null) {
                  window.clearTimeout(timerRef.current);
                  timerRef.current = null;
                }
              }}
              aria-label={popupBundle.languageMeta.dismissLabel}
              className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/15 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
