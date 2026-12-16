import { ServiceCopy } from "@/features/website/ServiceContent";
//
// /:slug/apply — opened by the "Buy Plan" button on every plan card
// (and on the plan detail page). A 3-step form: driver details -> review + plan -> checkout.
//
// The trailing underscore in "$slug_" keeps this page separate from /$slug
// (the plan detail page), so it is not rendered inside it.

import { createFileRoute } from "@tanstack/react-router";

import { SafarSurakshaCheckout } from "@/features/website/safar-suraksha/checkout/SafarSurakshaCheckout";
import { SafarSurakshaBottomNav } from "@/features/website/safar-suraksha/components/SafarSurakshaBottomNav";
import { SafarSurakshaFooter } from "@/features/website/safar-suraksha/components/SafarSurakshaFooter";
import { SafarSurakshaHeader } from "@/features/website/safar-suraksha/components/SafarSurakshaHeader";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";

export const Route = createFileRoute("/$slug_/apply")({
  component: SafarSurakshaCheckoutRoute,
  head: () => ({
    meta: [
      { title: "Buy Plan | Wahano Safar Suraksha" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function SafarSurakshaCheckoutRoute() {
  const { slug } = Route.useParams();

  return (
    <SafarSurakshaLanguageProvider>
      <div
        className="min-h-screen bg-section text-ink"
        style={{ colorScheme: "light" }}
      >
        <SafarSurakshaHeader />

        <main className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
          <SafarSurakshaCheckout slug={slug} />
          <ServiceCopy checkout />

          <SafarSurakshaFooter />
        </main>

        <SafarSurakshaBottomNav />
      </div>
    </SafarSurakshaLanguageProvider>
  );
}
