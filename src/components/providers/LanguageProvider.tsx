"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  isValidLanguage,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  type LanguageCode,
  type TranslationDictionary,
} from "@/lib/i18n/translations";

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  t: TRANSLATIONS.en,
});

const STORAGE_KEY = "vfy_language";
const COOKIE_KEY = "vfy_lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidLanguage(saved)) {
        setTimeout(() => setLanguageState(saved), 0);
        return;
      }
      const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_KEY}=([^;]*)`));
      const cookieVal = match ? decodeURIComponent(match[1]) : null;
      if (isValidLanguage(cookieVal)) {
        setTimeout(() => setLanguageState(cookieVal), 0);
      }
    } catch {
      // Ignore storage access failures in private browsing
    }
  }, []);

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
      document.cookie = `${COOKIE_KEY}=${encodeURIComponent(code)}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // Ignore storage errors
    }
  }, []);

  const t = TRANSLATIONS[language] ?? TRANSLATIONS.en;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export { SUPPORTED_LANGUAGES };
