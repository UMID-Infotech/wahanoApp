import { createFileRoute } from "@tanstack/react-router";

import { SafarSurakshaLandingPage } from "@/safar-suraksha/SafarSurakshaLandingPage";
import { SafarSurakshaLanguageProvider } from "@/safar-suraksha/i18n/SafarSurakshaLanguageProvider";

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
