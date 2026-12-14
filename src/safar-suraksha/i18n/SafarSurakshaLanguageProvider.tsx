import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import languageConfig from "@/safar-suraksha/data/common/languages.json";

export type SafarSurakshaLanguage = "hinglish" | "hi" | "en";

type SafarSurakshaLanguageContextValue = {
  language: SafarSurakshaLanguage;
  setLanguage: (language: SafarSurakshaLanguage) => void;
};

const SafarSurakshaLanguageContext =
  createContext<SafarSurakshaLanguageContextValue | null>(null);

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

export function useSafarSurakshaLanguage() {
  const context = useContext(SafarSurakshaLanguageContext);

  if (!context) {
    throw new Error(
      "useSafarSurakshaLanguage must be used inside SafarSurakshaLanguageProvider",
    );
  }

  return context;
}
