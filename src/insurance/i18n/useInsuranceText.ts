// wahano-insurance/src/insurance/i18n/useInsuranceText.ts
import {
  useInsuranceLanguage,
  type InsuranceLanguage,
} from "@/insurance/i18n/InsuranceLanguageProvider";

export type LocalizedText = Partial<Record<InsuranceLanguage, string>>;

export function useInsuranceText() {
  const { language } = useInsuranceLanguage();

  const getText = (content: LocalizedText | undefined): string => {
    if (!content) {
      return "";
    }

    const text =
      content[language] ?? content.hinglish ?? content.en ?? content.hi ?? "";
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
