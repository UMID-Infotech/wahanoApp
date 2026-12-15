import { createFileRoute } from "@tanstack/react-router";

import { SafarSurakshaLandingPage } from "@/features/website/safar-suraksha/SafarSurakshaLandingPage";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";

export const Route = createFileRoute("/wahano-safar-suraksha/")({
  component: SafarSurakshaPage,
});

function SafarSurakshaPage() {
  return (
    <SafarSurakshaLanguageProvider>
      <SafarSurakshaLandingPage />
    </SafarSurakshaLanguageProvider>
  );
}
