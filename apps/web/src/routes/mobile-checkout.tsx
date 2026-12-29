import { useCompany } from "@/shared/api/companySettings";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { useAuth } from "@/shared/context/AuthContext";
import { SafarSurakshaCheckout } from "@/features/website/safar-suraksha/checkout/SafarSurakshaCheckout";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";
import { Subscriptions } from "@/services/wahano/review-rating/Subscriptions";

export const Route = createFileRoute("/mobile-checkout")({
  validateSearch: (search: Record<string, unknown>) => ({
    slug: typeof search["slug"] === "string" ? search["slug"] : "",
    plan: typeof search["plan"] === "string" ? search["plan"] : "",
  }),
  head: () => ({
    meta: [
      { title: "Secure checkout | Wahano" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: HostedCheckout,
});

type Offer = {
  code: string;
  slug: string;
  name: string;
  comingSoon: boolean;
  purchaseEnabled: boolean;
  plans: {
    slug: string;
    validityDays?: number;
    price?: { isPlaceholder?: boolean; totalAmount: number };
  }[];
  reviewPlans?: { id: string }[];
};

function HostedCheckout() {
  const brand = useCompany()?.brandName ?? "WAHANO";
  const { slug, plan } = Route.useSearch();
  const { status, user } = useAuth();
  const [exchanging, setExchanging] = useState(true);
  const [error, setError] = useState("");
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const grant = new URLSearchParams(window.location.hash.slice(1)).get(
      "grant",
    );
    if (!grant) {
      setExchanging(false);
      return;
    }
    // Remove the transient credential before any payment script is loaded.
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search,
    );
    apiRequest("/api/auth/checkout-exchange", {
      method: "POST",
      body: { grant },
    })
      .then(() => window.location.reload())
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Checkout session expired.");
        setExchanging(false);
      });
  }, []);
  const {
    data,
    error: offerError,
    refetch,
  } = useQuery({
    queryKey: ["mobile-checkout-catalogue", slug],
    queryFn: () =>
      apiRequest<{ services: Offer[] }>(
        "/api/services?channel=mobile&include=plans&slug=" +
          encodeURIComponent(slug),
      ),
    enabled:
      !exchanging &&
      !error &&
      status === "authenticated" &&
      user?.role === "driver",
  });
  const service = data?.services.find(
    (s) => s.slug === slug && s.purchaseEnabled && !s.comingSoon,
  );
  const safar =
    service?.code === "SAFAR_SURAKSHA" &&
    service.plans.some(
      (p) =>
        p.slug === plan &&
        p.price &&
        !p.price.isPlaceholder &&
        Number.isFinite(p.price.totalAmount) &&
        p.price.totalAmount >= 0 &&
        Number.isSafeInteger(p.validityDays) &&
        p.validityDays! > 0,
    );
  const review =
    service?.code === "REVIEW_RATING" &&
    service.reviewPlans?.some((p) => p.id === plan);
  return (
    <main className="min-h-screen bg-section text-ink">
      <header className="bg-brand-800 px-4 py-5 text-white">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-xl font-bold">{brand} · Service checkout</h1>
        </div>
      </header>
      <div className="mx-auto max-w-3xl space-y-4 p-4">
        {exchanging || status === "loading" ? (
          <p>Opening secure checkout…</p>
        ) : error || status !== "authenticated" || user?.role !== "driver" ? (
          <p role="alert">
            {error ||
              "Return to the Wahano app and reopen checkout to verify your account."}
          </p>
        ) : (
          <>
            <p className="text-sm">
              Purchasing for registered mobile: {user.phone}
            </p>
            {offerError ? (
              <button
                type="button"
                className="underline"
                onClick={() => void refetch()}
              >
                Retry loading the plan
              </button>
            ) : !data ? (
              <p>Loading plan…</p>
            ) : safar ? (
              <SafarSurakshaLanguageProvider>
                <SafarSurakshaCheckout
                  slug={plan}
                  checkoutUser={user}
                  allowedPlanSlugs={service?.plans
                    .filter(
                      (p) =>
                        p.price &&
                        !p.price.isPlaceholder &&
                        Number.isFinite(p.price.totalAmount) &&
                        p.price.totalAmount >= 0 &&
                        Number.isSafeInteger(p.validityDays) &&
                        p.validityDays! > 0,
                    )
                    .map((p) => p.slug)}
                />
              </SafarSurakshaLanguageProvider>
            ) : review ? (
              <Subscriptions initialPlan={plan} />
            ) : (
              <p>
                This plan is no longer available. Return to the app and select
                another plan.
              </p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
