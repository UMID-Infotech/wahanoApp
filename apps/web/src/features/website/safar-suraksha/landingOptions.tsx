import { SafarSurakshaLandingPage } from "@/features/website/safar-suraksha/SafarSurakshaLandingPage";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";

export function SafarSurakshaPage() {
  return (
    <SafarSurakshaLanguageProvider>
      <SafarSurakshaLandingPage />
    </SafarSurakshaLanguageProvider>
  );
}
