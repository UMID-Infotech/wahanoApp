// wahano-insurance/src/insurance/i18n/InsuranceLanguageProvider.tsx
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import languageConfig from "@/insurance/data/common/languages.json";

export type InsuranceLanguage = "hinglish" | "hi" | "en";

type InsuranceLanguageContextValue = {
  language: InsuranceLanguage;
  setLanguage: (language: InsuranceLanguage) => void;
};

const InsuranceLanguageContext =
  createContext<InsuranceLanguageContextValue | null>(null);

function isValidLanguage(value: string | null): value is InsuranceLanguage {
  return languageConfig.languages.some((language) => language.code === value);
}

export function InsuranceLanguageProvider({
  children,
}: {
  children: ReactNode;
}) {
  const defaultLanguage = languageConfig.defaultLanguage as InsuranceLanguage;

  const [language, setLanguageState] =
    useState<InsuranceLanguage>(defaultLanguage);

  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem(languageConfig.storageKey);

      if (isValidLanguage(savedLanguage)) {
        setLanguageState(savedLanguage);
      }
    } catch {
      // Ignore localStorage errors.
    }
  }, []);

  const setLanguage = (newLanguage: InsuranceLanguage) => {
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
    <InsuranceLanguageContext.Provider value={value}>
      {children}
    </InsuranceLanguageContext.Provider>
  );
}

export function useInsuranceLanguage() {
  const context = useContext(InsuranceLanguageContext);

  if (!context) {
    throw new Error(
      "useInsuranceLanguage must be used inside InsuranceLanguageProvider",
    );
  }

  return context;
}
