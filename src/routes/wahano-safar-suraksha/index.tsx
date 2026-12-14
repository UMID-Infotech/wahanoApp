// wahano-insurance/src/routes/insurance/index.tsx
import { createFileRoute } from "@tanstack/react-router";

import { InsuranceLandingPage } from "@/insurance/InsuranceLandingPage";
import { InsuranceLanguageProvider } from "@/insurance/i18n/InsuranceLanguageProvider";

export const Route = createFileRoute("/wahano-safar-suraksha/")({
  component: InsurancePage,
});

function InsurancePage() {
  return (
    <InsuranceLanguageProvider>
      <InsuranceLandingPage />
    </InsuranceLanguageProvider>
  );
}
