import { PlanExtras } from "@/features/website/HomepageServices";
import { ServiceCopy } from "@/features/website/ServiceContent";
//
// /:slug — the page opened by "Explore More" on a plan card.
// Shows everything stored for the plan: provider, tagline, summary, price, highlights,
// every covered benefit and the call-to-action buttons.
import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";

import { SafarSurakshaBottomNav } from "@/features/website/safar-suraksha/components/SafarSurakshaBottomNav";
import { SafarSurakshaFooter } from "@/features/website/safar-suraksha/components/SafarSurakshaFooter";
import { SafarSurakshaHeader } from "@/features/website/safar-suraksha/components/SafarSurakshaHeader";
import {
  PlanIcon,
  CustomPlanIcon,
} from "@/features/website/safar-suraksha/components/PlanIcon";
import { SafarSurakshaLanguageProvider } from "@/features/website/safar-suraksha/i18n/SafarSurakshaLanguageProvider";
import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import { ApiError } from "@/shared/api/api";
import {
  getSafarSurakshaPlanBySlug,
  type SafarSurakshaPlan,
} from "@/shared/api/safarSurakshaPlanService";

export const Route = createFileRoute("/$slug")({
  component: PlanDetailRoute,
  head: () => ({
    meta: [{ title: "Protection Plan | Wahano Safar Suraksha" }],
  }),
});

const TEXT = {
  back: {
    hinglish: "Saare Plans Dekhein",
    hi: "सभी प्लान देखें",
    en: "Back to all plans",
  },
  highlights: {
    hinglish: "Protection Highlights",
    hi: "सुरक्षा की मुख्य विशेषताएं",
    en: "Protection Highlights",
  },
  benefits: {
    hinglish: "Covered Benefits",
    hi: "शामिल लाभ",
    en: "Benefits Covered",
  },
  priceNote: {
    hinglish:
      "*Indicative pricing. Final pricing applicable plan terms ke subject me hogi.",
    hi: "*सांकेतिक कीमत। अंतिम कीमत लागू प्लान शर्तों के अधीन होगी।",
    en: "*Indicative pricing. Final pricing is subject to applicable plan terms.",
  },
  termsNote: {
    hinglish:
      "Limits, eligibility, exclusions aur claim conditions plan ki official terms ke according hongi.",
    hi: "सीमाएं, पात्रता, अपवर्जन और क्लेम शर्तें प्लान की आधिकारिक शर्तों के अनुसार होंगी।",
    en: "Limits, eligibility, exclusions and claim conditions follow the plan's official terms.",
  },
  notFoundTitle: {
    hinglish: "Plan nahi mila",
    hi: "प्लान नहीं मिला",
    en: "Plan not found",
  },
  notFoundBody: {
    hinglish: "Yeh plan available nahi hai ya hata diya gaya hai.",
    hi: "यह प्लान उपलब्ध नहीं है या हटा दिया गया है।",
    en: "This plan is not available or has been removed.",
  },
  errorBody: {
    hinglish: "Plan load nahi ho paaya. Kripya dobara try karein.",
    hi: "प्लान लोड नहीं हो पाया। कृपया दोबारा प्रयास करें।",
    en: "We couldn't load this plan. Please try again.",
  },
};

function PlanDetailRoute() {
  return (
    <SafarSurakshaLanguageProvider>
      <PlanDetailPage />
    </SafarSurakshaLanguageProvider>
  );
}

function PlanDetailPage() {
  const { slug } = Route.useParams();
  const { getText } = useSafarSurakshaText();

  const {
    data: plan,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["safar-suraksha-plan", slug],
    queryFn: () => getSafarSurakshaPlanBySlug(slug),
    // A missing plan (404) will not appear on retry, so show "not found" straight away
    retry: (failureCount, err) =>
      !(err instanceof ApiError && err.status === 404) && failureCount < 2,
  });

  const isNotFound =
    isError && error instanceof ApiError && error.status === 404;

  return (
    <div
      className="min-h-screen bg-section text-ink"
      style={{ colorScheme: "light" }}
    >
      <SafarSurakshaHeader />

      <main className="pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-6 sm:pt-8 lg:px-8 lg:pb-20">
          <Link
            to="/wahano-safar-suraksha"
            hash="wahano-safar-suraksha-plans"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-700 transition hover:text-brand-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {getText(TEXT.back)}
          </Link>

          {isPending ? (
            <PlanSkeleton />
          ) : isError ? (
            <div className="mt-6 rounded-[24px] border border-copy-200 bg-paper p-8 text-center shadow-sm">
              <ShieldCheck className="mx-auto h-12 w-12 text-brand-200" />
              <h1 className="mt-4 text-2xl font-black tracking-tight">
                {isNotFound
                  ? getText(TEXT.notFoundTitle)
                  : getText(TEXT.errorBody)}
              </h1>
              {isNotFound && (
                <p className="mt-2 text-sm text-copy-600">
                  {getText(TEXT.notFoundBody)}
                </p>
              )}
            </div>
          ) : (
            <>
              <PlanDetail plan={plan} />
              <PlanExtras plan={plan} />
              <ServiceCopy />
            </>
          )}
        </div>

        <SafarSurakshaFooter />
      </main>

      <SafarSurakshaBottomNav />
    </div>
  );
}

function PlanSkeleton() {
  return (
    <div
      className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]"
      aria-busy="true"
    >
      <div className="h-64 animate-pulse rounded-[24px] bg-paper lg:h-[420px]" />
      <div className="space-y-4">
        <div className="h-8 w-3/4 animate-pulse rounded-xl bg-paper" />
        <div className="h-5 w-1/2 animate-pulse rounded-xl bg-paper" />
        <div className="h-32 animate-pulse rounded-2xl bg-paper" />
      </div>
    </div>
  );
}

function PlanHeroImage({
  plan,
  alt,
}: {
  plan: SafarSurakshaPlan;
  alt: string;
}) {
  // Prefer the large hero image; fall back to the card image, then to an icon.
  const sources = [plan.image.hero, plan.image.card].filter(
    (src): src is string => Boolean(src),
  );
  const [sourceIndex, setSourceIndex] = useState(0);
  const src = sources[sourceIndex];

  if (!src) {
    return (
      <div className="flex h-full min-h-64 w-full items-center justify-center">
        <ShieldCheck className="h-20 w-20 text-brand-200" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setSourceIndex((current) => current + 1)}
      className="h-full min-h-64 w-full object-cover object-center"
    />
  );
}

function PlanDetail({ plan }: { plan: SafarSurakshaPlan }) {
  const { getText } = useSafarSurakshaText();
  const name = getText(plan.name);

  return (
    <article className="mt-5 space-y-6 lg:space-y-8">
      <div className="grid overflow-hidden rounded-[24px] border border-copy-200 bg-paper shadow-md shadow-copy-200/50 lg:grid-cols-[1.05fr_0.95fr] lg:rounded-[32px]">
        <div className="relative overflow-hidden bg-brand-50 lg:min-h-[460px]">
          <PlanHeroImage plan={plan} alt={name} />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-ink/10 to-transparent" />
        </div>

        <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-2">
            {plan.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1.5 text-[11px] font-black uppercase tracking-wide text-brand-700">
                <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
                {getText(plan.audience)}
              </span>
            )}

            <span className="rounded-full border border-copy-200 bg-paper px-3 py-1.5 text-[11px] font-bold text-copy-600">
              {plan.provider.name}
            </span>
          </div>

          {!plan.featured && (
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-copy-500">
              {getText(plan.audience)}
            </p>
          )}

          <h1 className="mt-4 text-[1.9rem] font-black leading-[1.1] tracking-[-0.04em] text-ink sm:text-4xl">
            {name}
          </h1>

          <p className="mt-2 text-sm font-bold leading-6 text-brand-700 sm:text-base">
            {getText(plan.tagline)}
          </p>

          <p className="mt-4 text-sm leading-7 text-copy-600 sm:text-base">
            {getText(plan.summary)}
          </p>

          <div className="mt-6 border-t border-copy-100 pt-5">
            <div className="flex items-end gap-1">
              <span className="pb-1 text-base font-black text-copy-700">₹</span>
              <span className="text-4xl font-black leading-none tracking-[-0.045em] text-ink">
                {plan.price.amount.toLocaleString("en-IN")}
              </span>
              <span className="pb-1 text-sm font-semibold text-copy-500">
                {plan.validityDays ? " · " + plan.validityDays + " days" : ""}
              </span>
            </div>

            {plan.price.isPlaceholder && (
              <p className="mt-1.5 text-xs leading-5 text-copy-500">
                {getText(TEXT.priceNote)}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {plan.purchaseEnabled === false ? (
              <span className="inline-flex items-center justify-center rounded-xl bg-muted p-3 text-sm font-semibold text-foreground">
                {plan.comingSoon ? "Coming soon" : "Sales paused"}
              </span>
            ) : (
              <Link
                to="/$slug/apply"
                params={{ slug: plan.slug }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 text-sm font-black text-paper shadow-md shadow-brand-600/15 transition hover:bg-brand-hover"
              >
                {getText(plan.ctas.purchase.label)}
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            )}
          </div>
        </div>
      </div>

      <section className="rounded-[24px] border border-copy-200 bg-paper p-5 shadow-sm sm:p-8">
        <h2 className="text-xl font-black tracking-tight sm:text-2xl">
          {getText(TEXT.highlights)}
        </h2>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {plan.highlights.map((item, index) => (
            <div
              key={index}
              className="flex items-center gap-3 rounded-2xl border border-copy-200 bg-section p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <PlanIcon type={item.icon} className="h-5 w-5" />
              </div>

              <span className="text-sm font-bold leading-5 text-copy-700">
                {getText(item.text)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {plan.benefits.length > 0 && (
        <section className="rounded-[24px] border border-copy-200 bg-paper p-5 shadow-sm sm:p-8">
          <h2 className="text-xl font-black tracking-tight sm:text-2xl">
            {getText(TEXT.benefits)}
          </h2>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {plan.benefits.map((benefit) => (
              <li
                key={benefit.id}
                className="flex items-start gap-3 rounded-2xl border border-copy-200 p-4"
              >
                <CustomPlanIcon url={benefit.icon ?? ""}>
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                </CustomPlanIcon>
                <span className="text-sm font-bold leading-6 text-copy-800">
                  {getText(benefit.title)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50 p-3.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <p className="text-xs leading-5 text-copy-600">
              {getText(TEXT.termsNote)}
            </p>
          </div>
        </section>
      )}

      <section className="rounded-[24px] bg-brand-700 p-6 text-paper shadow-lg shadow-brand-900/10 sm:p-8">
        <p className="text-xl font-black leading-7">{name}</p>
        <p className="mt-1 text-sm text-brand-50">{getText(plan.tagline)}</p>

        {plan.purchaseEnabled === false ? (
          <span className="inline-flex items-center justify-center rounded-xl bg-muted p-3 text-sm font-semibold text-foreground">
            {plan.comingSoon ? "Coming soon" : "Sales paused"}
          </span>
        ) : (
          <Link
            to="/$slug/apply"
            params={{ slug: plan.slug }}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-paper px-6 text-sm font-black text-brand-700 transition hover:bg-brand-50 sm:w-auto"
          >
            {getText(plan.ctas.purchase.label)}
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </section>
    </article>
  );
}
