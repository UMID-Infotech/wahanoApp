// wahano-insurance/src/routes/$slug_.apply.tsx
//
// /:slug/apply — opened by the "Get Insured" button on every plan card
// (and on the plan detail page). A 3-step form: driver details -> review + plan -> checkout.
//
// The trailing underscore in "$slug_" keeps this page separate from /$slug
// (the plan detail page), so it is not rendered inside it.

import { createFileRoute } from "@tanstack/react-router";

import { GetInsuredFlow } from "@/insurance/get-insured/GetInsuredFlow";
import { InsuranceBottomNav } from "@/insurance/components/InsuranceBottomNav";
import { InsuranceFooter } from "@/insurance/components/InsuranceFooter";
import { InsuranceHeader } from "@/insurance/components/InsuranceHeader";
import { InsuranceLanguageProvider } from "@/insurance/i18n/InsuranceLanguageProvider";

export const Route = createFileRoute("/$slug_/apply")({
  component: GetInsuredRoute,
  head: () => ({
    meta: [
      { title: "Get Insured | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function GetInsuredRoute() {
  const { slug } = Route.useParams();

  return (
    <InsuranceLanguageProvider>
      <div
        className="min-h-screen bg-[#f8fbf9] text-slate-950"
        style={{ colorScheme: "light" }}
      >
        <InsuranceHeader />

        <main className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
          <GetInsuredFlow slug={slug} />

          <InsuranceFooter />
        </main>

        <InsuranceBottomNav />
      </div>
    </InsuranceLanguageProvider>
  );
}
