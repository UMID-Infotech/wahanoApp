import {
  SafarSurakshaLanguageContext,
  type SafarSurakshaLanguage,
} from "./SafarSurakshaLanguageContext";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import languageConfig from "@/features/website/safar-suraksha/data/common/languages.json";

function isValidLanguage(value: string | null): value is SafarSurakshaLanguage {
  return languageConfig.languages.some((language) => language.code === value);
}

export function SafarSurakshaLanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const defaultLanguage =
    languageConfig.defaultLanguage as SafarSurakshaLanguage;

  const [language, setLanguageState] =
    useState<SafarSurakshaLanguage>(defaultLanguage);

  useEffect(() => {
    try {
      const savedLanguage =
        localStorage.getItem(languageConfig.storageKey) ??
        localStorage.getItem("wahano-insurance-language");

      if (isValidLanguage(savedLanguage)) {
        setLanguageState(savedLanguage);
      }
    } catch {
      // Ignore localStorage errors.
    }
  }, []);

  const setLanguage = (newLanguage: SafarSurakshaLanguage) => {
    setLanguageState(newLanguage);

    try {
      localStorage.setItem(languageConfig.storageKey, newLanguage);
    } catch {
      // Ignore localStorage errors.
    }
  };

  const value = useMemo(
    () => ({
      language,
      setLanguage,
    }),
    [language],
  );

  return (
    <SafarSurakshaLanguageContext.Provider value={value}>
      {children}
    </SafarSurakshaLanguageContext.Provider>
  );
}
