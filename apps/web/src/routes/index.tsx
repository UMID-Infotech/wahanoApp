import { createFileRoute } from "@tanstack/react-router";
import { safarHead } from "@/features/website/safar-suraksha/landingHead";
import { SafarSurakshaLandingPage } from "@/features/website/safar-suraksha/SafarSurakshaLandingPage";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";
export const Route = createFileRoute("/")({
  component: () => (
    <SafarSurakshaLanguageProvider>
      <SafarSurakshaLandingPage homepage />
    </SafarSurakshaLanguageProvider>
  ),
  head: safarHead,
});
