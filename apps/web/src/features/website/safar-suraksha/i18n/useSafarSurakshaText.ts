import {
  useSafarSurakshaLanguage,
  type SafarSurakshaLanguage,
} from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageContext";

export type LocalizedText = Partial<Record<SafarSurakshaLanguage, string>>;

export function useSafarSurakshaText() {
  const { language } = useSafarSurakshaLanguage();

  const getText = (content: LocalizedText | undefined): string => {
    if (!content) {
      return "";
    }

    const text =
      content[language] ?? content.hinglish ?? content.en ?? content.hi ?? "";
    if (/^get insured$/i.test(text.trim()))
      return language === "hi" ? "सुरक्षा लें" : "Buy Plan";
    // Previously seeded FAQ entries can still contain the old section name.
    return text.replace(
      /\bInsurance Plans(?= section| सेक्शन)/gi,
      language === "hi"
        ? "वाहनो सफर सुरक्षा प्लान"
        : "Wahano Safar Suraksha Plans",
    );
  };

  return {
    language,
    getText,
  };
}
