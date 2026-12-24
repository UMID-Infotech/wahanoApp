// apps/mobile/src/utils/localizedText.ts

export interface LocalizedText {
  en?: string;
  hi?: string;
  hinglish?: string;
}

// Picks the text for a language. Falls back to the other languages
// when the chosen one is empty, so a plan never shows a blank name.
export const pickLocalized = (
  text: LocalizedText | null | undefined,
  locale: keyof LocalizedText = "en",
): string => {
  if (!text) return "";
  const order: (keyof LocalizedText)[] = [locale, "en", "hinglish", "hi"];
  for (const key of order) {
    const value = text[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return "";
};