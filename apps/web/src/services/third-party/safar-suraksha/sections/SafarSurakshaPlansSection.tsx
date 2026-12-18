//apps/web/src/features/website/safar-suraksha/sections/SafarSurakshaPlansSection.tsx
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  HandHelping,
  ReceiptIndianRupee,
  ShieldCheck,
  Users,
  Waypoints,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useSafarSurakshaText } from "@/features/website/safar-suraksha/i18n/useSafarSurakshaText";
import {
  getSafarSurakshaPlans,
  type SafarSurakshaPlan,
} from "@/services/third-party/safar-suraksha/api/safarSurakshaPlanService";

type Plan = SafarSurakshaPlan;
type GetText = (value: {
  hinglish?: string;
  hi?: string;
  en?: string;
}) => string;

function getBenefitAppearance(type: string) {
  switch (type) {
    case "shield":
      return {
        Icon: ReceiptIndianRupee,
        tile: "border-danger-200 bg-danger-50 hover:border-danger-300",
        icon: "bg-danger-600 shadow-danger-600/20",
      };
    case "medical":
      return {
        Icon: HandHelping,
        tile: "border-review-200 bg-review-50 hover:border-review-300",
        icon: "bg-review-600 shadow-review-600/20",
      };

    case "disability":
      return {
        Icon: Waypoints,
        tile: "border-info-200 bg-info-50 hover:border-info-300",
        icon: "bg-info-600 shadow-info-600/20",
      };

    case "family":
      return {
        Icon: Users,
        tile: "border-highlight-200 bg-highlight-50 hover:border-highlight-300",
        icon: "bg-highlight-500 shadow-highlight-500/20",
      };

    default:
      return {
        Icon: ShieldCheck,
        tile: "border-danger-200 bg-danger-50 hover:border-danger-300",
        icon: "bg-danger-600 shadow-danger-600/20",
      };
  }
}

// The four boxes shown inside every plan card.
// "icon" decides the icon and colour: shield (red), medical (purple),
// disability (blue), family (orange). To change the text, edit it here.
const PLAN_BENEFITS = [
  {
    icon: "shield",
    text: {
      hinglish: "Challan Check & Pay",
      hi: "चालान चेक और भुगतान",
      en: "Challan Check & Pay",
    },
  },
  {
    icon: "medical",
    text: {
      hinglish: "24×7 Legal Help",
      hi: "24×7 कानूनी सहायता",
      en: "24×7 Legal Help",
    },
  },
  {
    icon: "disability",
    text: {
      hinglish: "Free 1100 Points*",
      hi: "1100 फ्री पॉइंट्स*",
      en: "Free 1100 Points*",
    },
  },
  {
    icon: "family",
    text: {
      hinglish: "Free Wahano Safar Suraksha",
      hi: "फ्री वाहनो सफर सुरक्षा",
      en: "Free Wahano Safar Suraksha",
    },
  },
];

const SECTION_TEXT = {
  eyebrow: {
    hinglish: "PROTECTION PLANS",
    hi: "सुरक्षा प्लान",
    en: "PROTECTION PLANS",
  },
  title: {
    hinglish: "Apne Safar Ke Liye Sahi Protection Choose Karein",
    hi: "अपने सफर के लिए सही सुरक्षा चुनें",
    en: "Choose the Right Protection for Your Journey",
  },
  description: {
    hinglish:
      "Available driver protection plans ko explore karein, benefits samjhein aur apni requirement ke according plan choose karein.",
    hi: "उपलब्ध ड्राइवर सुरक्षा प्लान देखें, उनके लाभ समझें और अपनी आवश्यकता के अनुसार सही प्लान चुनें।",
    en: "Explore available driver protection plans, understand their benefits and choose protection that suits your needs.",
  },
  loadError: {
    hinglish:
      "Plans abhi load nahi ho paaye. Kripya thodi der baad dobara try karein.",
    hi: "प्लान अभी लोड नहीं हो पाए। कृपया थोड़ी देर बाद दोबारा प्रयास करें।",
    en: "We couldn't load the plans right now. Please try again in a moment.",
  },
  labels: {
    detailsNote: {
      hinglish:
        "Detailed benefits, limits, eligibility, exclusions aur claim conditions plan detail page par available hain.",
      hi: "विस्तृत लाभ, सीमाएं, पात्रता, अपवर्जन और क्लेम शर्तें प्लान विवरण पेज पर उपलब्ध हैं।",
      en: "Detailed benefits, limits, eligibility, exclusions and claim conditions are available on the plan detail page.",
    },
    priceNote: {
      hinglish:
        "*Indicative pricing. Final pricing applicable plan terms ke subject me hogi.",
      hi: "*सांकेतिक कीमत। अंतिम कीमत लागू प्लान शर्तों के अधीन होगी।",
      en: "*Indicative pricing. Final pricing is subject to applicable plan terms.",
    },
  },
};

export function SafarSurakshaPlansSection() {
  const { getText } = useSafarSurakshaText();
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  const {
    data: plans = [],
    isPending,
    isError,
  } = useQuery({
    queryKey: ["safar-suraksha-plans"],
    queryFn: getSafarSurakshaPlans,
  });

  const activePlans = plans.filter((plan) => plan.status === "active");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px",
      },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  if (!isPending && !isError && activePlans.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id="wahano-safar-suraksha-plans"
      className="scroll-mt-16 overflow-hidden bg-paper py-4 sm:py-6 lg:scroll-mt-24 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`max-w-3xl transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none lg:mx-auto lg:text-center ${
            isVisible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <p className="text-sm font-black uppercase tracking-[0.12em] text-brand-600 lg:text-xs lg:tracking-[0.18em]">
            {getText(SECTION_TEXT.eyebrow)}
          </p>

          <h2 className="mt-4 hidden text-[2.8rem] font-black leading-[1.08] tracking-[-0.035em] text-ink lg:block">
            {getText(SECTION_TEXT.title)}
          </h2>

          <p className="mt-5 hidden text-base leading-7 text-copy-600 lg:mx-auto lg:block lg:max-w-2xl">
            {getText(SECTION_TEXT.description)}
          </p>
        </div>

        <div className="mx-auto mt-3 max-w-5xl space-y-4 lg:mt-10 lg:space-y-7">
          {isPending ? (
            <div
              className="h-[300px] animate-pulse rounded-[22px] border border-copy-200 bg-copy-50 lg:h-[470px] lg:rounded-[28px]"
              aria-busy="true"
            />
          ) : isError ? (
            <div className="rounded-2xl border border-copy-200 bg-section p-6 text-center text-sm font-semibold text-copy-600">
              {getText(SECTION_TEXT.loadError)}
            </div>
          ) : (
            activePlans.map((plan, index) => (
              <PlanCard
                key={plan._id}
                plan={plan}
                planIndex={index}
                getText={getText}
                isVisible={isVisible}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}

function PlanCard({
  plan,
  planIndex,
  getText,
  isVisible,
}: {
  plan: Plan;
  planIndex: number;
  getText: GetText;
  isVisible: boolean;
}) {
  return (
    <article
      className={`group overflow-hidden rounded-[22px] border border-copy-200 bg-paper shadow-md shadow-copy-200/50 transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none lg:rounded-[28px] lg:shadow-sm lg:hover:border-brand-200 lg:hover:shadow-xl lg:hover:shadow-brand-100/40 ${
        isVisible ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
      }`}
      style={{ transitionDelay: `${120 + planIndex * 100}ms` }}
    >
      <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
        <div className="relative h-[clamp(110px,17svh,145px)] overflow-hidden bg-brand-50 lg:aspect-auto lg:h-auto lg:min-h-[470px]">
          {plan.image.card ? (
            <img
              src={plan.image.card}
              alt={getText(plan.name)}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 lg:group-hover:scale-[1.025]"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <ShieldCheck className="h-16 w-16 text-brand-200 lg:h-20 lg:w-20" />
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-ink/10 to-transparent lg:h-20" />
        </div>

        <div className="flex flex-col justify-center bg-paper p-3.5 lg:bg-section lg:p-10">
          <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">
            {plan.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-1 text-xs font-black uppercase leading-4 tracking-wide text-brand-700 lg:px-3 lg:py-1.5 lg:text-[9px]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                {getText(plan.audience)}
              </span>
            )}

            <span className="rounded-full border border-copy-200 bg-paper px-2.5 py-1 text-xs font-bold leading-4 text-copy-600 lg:px-3 lg:py-1.5 lg:text-[9px]">
              {plan.provider.name}
            </span>
          </div>

          <h3 className="mt-2 text-xl font-black leading-tight tracking-[-0.035em] text-ink lg:mt-5 lg:text-3xl">
            {getText(plan.name)}
          </h3>

          <p className="mt-0.5 text-[13px] font-bold leading-[1.15rem] text-brand-700 lg:mt-2 lg:text-sm lg:leading-6">
            {getText(plan.tagline)}
          </p>

          {plan.summary && (
            <p className="mt-4 hidden max-w-xl text-sm leading-6 text-copy-600 lg:block">
              {getText(plan.summary)}
            </p>
          )}

          <div className="mt-3 grid grid-cols-2 gap-2 lg:mt-6 lg:gap-2.5">
            {PLAN_BENEFITS.map((item, index) => {
              const appearance = getBenefitAppearance(item.icon);
              const BenefitIcon = appearance.Icon;

              return (
                <div
                  key={index}
                  className={`flex min-w-0 items-start gap-2 rounded-xl border p-2.5 transition-[border-color,box-shadow] duration-200 hover:shadow-sm lg:items-center lg:gap-2.5 lg:px-3 lg:py-3 ${appearance.tile}`}
                >
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-paper shadow-sm lg:h-9 lg:w-9 lg:rounded-xl ${appearance.icon}`}
                  >
                    <BenefitIcon
                      aria-hidden="true"
                      strokeWidth={2}
                      className="h-4 w-4 lg:h-5 lg:w-5"
                    />
                  </div>

                  <span className="min-w-0 break-words text-[12px] font-bold leading-[1.1rem] text-copy-900 lg:text-[11px] lg:leading-4">
                    {getText(item.text)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-3 border-t border-copy-100 pt-2.5 lg:mt-6 lg:border-0 lg:pt-0">
            <div className="flex items-end gap-1">
              <span className="pb-1 text-sm font-black text-copy-700 lg:text-base">
                ₹
              </span>

              <span className="text-[1.9rem] font-black leading-none tracking-[-0.045em] text-ink lg:text-4xl">
                {plan.price.amount.toLocaleString("en-IN")}
              </span>

              <span className="pb-0.5 text-sm font-semibold text-copy-500 lg:pb-1 lg:text-xs">
                {plan.validityDays ? " · " + plan.validityDays + " days" : ""}
              </span>
            </div>

            {plan.price.isPlaceholder && (
              <p className="mt-1 text-[11px] leading-4 text-copy-500 lg:text-[9px]">
                {getText(SECTION_TEXT.labels.priceNote)}
              </p>
            )}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 lg:mt-6 lg:flex lg:gap-3">
            <Link
              to="/$slug"
              params={{ slug: plan.slug }}
              className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl border border-brand-600 bg-paper px-2 text-center text-sm font-black text-brand-700 transition hover:bg-brand-50 lg:min-h-12 lg:gap-2 lg:px-6 lg:text-xs"
            >
              {getText(plan.ctas.explore.label)}
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>

            {plan.purchaseEnabled === false ? (
              <span className="inline-flex items-center justify-center rounded-xl bg-muted p-3 text-sm font-semibold text-foreground">
                {plan.comingSoon ? "Coming soon" : "Sales paused"}
              </span>
            ) : (
              <Link
                to="/$slug/apply"
                params={{ slug: plan.slug }}
                className="inline-flex min-h-11 items-center justify-center gap-1 rounded-xl bg-brand-600 px-2 text-center text-sm font-black text-paper shadow-md shadow-brand-600/15 transition hover:bg-brand-hover lg:min-h-12 lg:gap-2 lg:px-6 lg:text-xs"
              >
                {getText(plan.ctas.purchase.label)}
                <ArrowRight className="h-4 w-4 shrink-0" />
              </Link>
            )}
          </div>

          <div className="mt-5 hidden items-start gap-2.5 rounded-xl border border-brand-100 bg-brand-50 p-3 lg:flex">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            <p className="text-[10px] leading-5 text-copy-600">
              {getText(SECTION_TEXT.labels.detailsNote)}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
