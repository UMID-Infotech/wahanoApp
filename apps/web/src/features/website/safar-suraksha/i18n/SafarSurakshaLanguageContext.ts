import { createContext, useContext } from "react";
export type SafarSurakshaLanguage = "hinglish" | "hi" | "en";

type SafarSurakshaLanguageContextValue = {
  language: SafarSurakshaLanguage;
  setLanguage: (language: SafarSurakshaLanguage) => void;
};

export const SafarSurakshaLanguageContext =
  createContext<SafarSurakshaLanguageContextValue | null>(null);

export function useSafarSurakshaLanguage() {
  const context = useContext(SafarSurakshaLanguageContext);

  if (!context) {
    throw new Error(
      "useSafarSurakshaLanguage must be used inside SafarSurakshaLanguageProvider",
    );
  }

  return context;
}
