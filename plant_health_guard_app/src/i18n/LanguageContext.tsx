import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SCHEDULED_LANGUAGES, getTranslation, LanguageMeta, TranslationDictionary } from './languages';
import { getUiExtras, UiExtras, FULL_APP_TITLE } from './uiExtras';
import {
  localizeStatus,
  localizeCrop,
  localizeDynamicText,
  localizeSoilTexture,
} from './dynamicLocalizer';

interface LanguageContextType {
  currentLang: string;
  languageMeta: LanguageMeta;
  t: TranslationDictionary;
  ui: UiExtras;
  setLanguage: (code: string) => void;
  availableLanguages: LanguageMeta[];
  isRtl: boolean;
  localizeStatus: (status: string) => string;
  localizeCrop: (crop: string) => string;
  localizeText: (text: string) => string;
  localizeSoilTexture: (texture: string) => string;
}

const LANG_STORAGE_KEY = 'plant_health_guard_lang';
const LEGACY_LANG_STORAGE_KEY = 'kisan_rog_lang';

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentLang, setCurrentLangState] = useState<string>(() => {
    return (
      localStorage.getItem(LANG_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_LANG_STORAGE_KEY) ||
      'en'
    );
  });

  const languageMeta =
    SCHEDULED_LANGUAGES.find((l) => l.code === currentLang) || SCHEDULED_LANGUAGES[0];
  const t = getTranslation(currentLang);
  const ui = getUiExtras(currentLang);
  const isRtl = Boolean(languageMeta.isRtl);

  const setLanguage = (code: string) => {
    setCurrentLangState(code);
    localStorage.setItem(LANG_STORAGE_KEY, code);
  };

  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    document.title = FULL_APP_TITLE;
  }, [currentLang, isRtl]);

  return (
    <LanguageContext.Provider
      value={{
        currentLang,
        languageMeta,
        t,
        ui,
        setLanguage,
        availableLanguages: SCHEDULED_LANGUAGES,
        isRtl,
        localizeStatus: (status: string) => localizeStatus(status, currentLang),
        localizeCrop: (crop: string) => localizeCrop(crop, currentLang),
        localizeText: (text: string) => localizeDynamicText(text, currentLang),
        localizeSoilTexture: (texture: string) => localizeSoilTexture(texture, currentLang),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
