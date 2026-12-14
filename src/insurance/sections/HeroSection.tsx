import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import heroData from "@/insurance/data/home/hero.json";
import siteData from "@/insurance/data/common/site.json";
import { useInsuranceText } from "@/insurance/i18n/useInsuranceText";

type TrustAppearance = {
  Icon: LucideIcon;
  card: string;
  icon: string;
};

function getTrustAppearance(type: string): TrustAppearance {
  switch (type) {
    case "clipboard":
      return {
        Icon: ClipboardList,
        card: "border-purple-200 bg-purple-50/95 hover:border-purple-300",
        icon: "bg-purple-600 shadow-purple-600/20",
      };

    case "wallet":
      return {
        Icon: WalletCards,
        card: "border-orange-200 bg-orange-50/95 hover:border-orange-300",
        icon: "bg-orange-500 shadow-orange-500/20",
      };

    case "shield":
    default:
      return {
        Icon: ShieldCheck,
        card: "border-red-200 bg-red-50/95 hover:border-red-300",
        icon: "bg-red-600 shadow-red-600/20",
      };
  }
}

export function HeroSection() {
  const { getText } = useInsuranceText();
  const desktopHeroRef = useRef<HTMLDivElement>(null);

  const [parallaxY, setParallaxY] = useState(0);
  const [pageReady, setPageReady] = useState(false);

  useEffect(() => {
    let scrollFrame = 0;
    let readyFrame = 0;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    readyFrame = requestAnimationFrame(() => {
      setPageReady(true);
    });

    if (reduceMotion) {
      return () => {
        cancelAnimationFrame(readyFrame);
      };
    }

    const updateParallax = () => {
      if (window.innerWidth < 1024) {
        setParallaxY(0);
        return;
      }

      const hero = desktopHeroRef.current;
      if (!hero) return;

      const rect = hero.getBoundingClientRect();
      const movement = -rect.top * 0.055;
      const clampedMovement = Math.max(-28, Math.min(28, movement));

      setParallaxY(clampedMovement);
    };

    const handleScroll = () => {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = requestAnimationFrame(updateParallax);
    };

    updateParallax();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });
    window.addEventListener("resize", handleScroll);

    return () => {
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(readyFrame);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <section
      id="wahano-safar-suraksha-home"
      className="scroll-mt-16 overflow-hidden border-b border-slate-200 bg-white lg:scroll-mt-24"
    >
      {/* Desktop hero */}
      <div
        ref={desktopHeroRef}
        className="relative hidden min-h-[calc(100vh-72px)] overflow-hidden lg:block"
      >
        <img
          src={heroData.image.desktop}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[72%_top] will-change-transform"
          style={{
            transform: `translate3d(0, ${Math.max(
              0,
              parallaxY * 0.35,
            )}px, 0) scale(${pageReady ? 1 : 1.015})`,
            transformOrigin: "top right",
            transition:
              "transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white via-white/95 via-[37%] to-white/5" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/10 via-transparent to-white/10" />

        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-72px)] max-w-7xl items-center px-8 py-12">
          <div className="grid w-full grid-cols-[0.92fr_1.08fr] gap-12">
            <div
              className="flex items-center"
              style={{
                opacity: pageReady ? 1 : 0,
                transform: pageReady
                  ? "translateY(0)"
                  : "translateY(24px)",
                transition:
                  "opacity 700ms ease, transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <div className="max-w-[610px]">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-sm backdrop-blur-sm">
                  <ShieldCheck className="h-4 w-4" />
                  {getText(heroData.badge)}
                </div>

                <h1 className="mt-5 text-6xl font-black leading-[0.96] tracking-[-0.05em] text-slate-950 xl:text-[4.9rem]">
                  {getText(heroData.title)}
                </h1>

                <h2 className="mt-5 max-w-[590px] text-[1.85rem] font-black leading-[1.15] tracking-[-0.025em] text-slate-900 xl:text-[2.05rem]">
                  {getText(heroData.headline)}
                </h2>

                <p className="mt-4 text-sm font-bold text-emerald-700">
                  {getText(heroData.audience)}
                </p>

                <p className="mt-5 max-w-xl text-base leading-7 text-slate-600">
                  {getText(heroData.description)}
                </p>

                <div className="mt-7 space-y-3">
                  {heroData.benefits.map((benefit, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 text-sm font-semibold text-slate-700"
                    >
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      {getText(benefit)}
                    </div>
                  ))}
                </div>

                <a
                  href={siteData.routes.defaultPurchase}
                  className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-emerald-100"
                >
                  {getText(heroData.primaryCta.label)}
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div
              className="flex min-h-[620px] items-end justify-end pb-5"
              style={{
                opacity: pageReady ? 1 : 0,
                transform: pageReady
                  ? "translateY(0)"
                  : "translateY(32px)",
                transition:
                  "opacity 850ms 120ms ease, transform 850ms 120ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <div className="w-full max-w-[640px]">
                <div className="mb-4 ml-auto max-w-[430px] rounded-2xl border border-white/80 bg-white/94 p-5 shadow-2xl shadow-slate-900/10 backdrop-blur-md">
                  <div className="text-3xl font-black leading-none text-emerald-500">
                    “
                  </div>

                  <p className="-mt-1 text-sm font-medium leading-6 text-slate-700">
                    {getText(heroData.testimonial.quote)}
                  </p>

                  <p className="mt-3 text-xs font-black text-slate-950">
                    — {getText(heroData.testimonial.name)}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {heroData.trustCards.map((card, index) => (
                    <DesktopTrustCard
                      key={`${card.icon}-${index}`}
                      appearance={getTrustAppearance(card.icon)}
                      title={getText(card.title)}
                      description={getText(card.description)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile hero */}
      <div className="bg-[#f7fbf9] lg:hidden">
        <div className="relative h-[280px] overflow-hidden min-[390px]:h-[320px] sm:h-[430px]">
          <img
            src={heroData.image.mobile}
            alt={getText(heroData.image.alt)}
            className="absolute inset-0 h-full w-full object-cover object-[66%_center]"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-[#f7fbf9]/45" />

          <div className="relative z-10 px-4 pt-5 sm:px-6 sm:pt-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/95 px-3 py-1.5 text-sm font-bold leading-5 text-emerald-700 shadow-sm">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              {getText(heroData.badge)}
            </span>
          </div>
        </div>

        <div className="relative z-10 -mt-11 px-4 pb-9 sm:px-6">
          <div className="mx-auto max-w-xl rounded-[26px] border border-slate-200/90 bg-white px-5 py-5 shadow-xl shadow-slate-200/60 sm:px-7 sm:py-6">
            <h1 className="text-[2.1rem] font-black leading-[1.02] tracking-[-0.045em] text-slate-950 sm:text-5xl">
              {getText(heroData.title)}
            </h1>

            <h2 className="mt-2.5 text-[1.2rem] font-black leading-[1.25] tracking-[-0.02em] text-slate-900 sm:text-xl">
              {getText(heroData.headline)}
            </h2>

            <p className="mt-2 text-sm font-bold leading-5 text-emerald-700">
              {getText(heroData.audience)}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3">
              {heroData.benefits.map((benefit, index) => (
                <div
                  key={index}
                  className="flex items-start gap-1.5 text-sm font-semibold leading-[1.2rem] text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{getText(benefit)}</span>
                </div>
              ))}
            </div>

            <a
              href={siteData.routes.defaultPurchase}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-base font-bold text-white shadow-md shadow-emerald-600/15 transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-100"
            >
              {getText(heroData.primaryCta.label)}
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mx-auto mt-4 grid max-w-xl grid-cols-3 gap-2">
            {heroData.trustCards.map((card, index) => (
              <MobileTrustCard
                key={`${card.icon}-${index}`}
                appearance={getTrustAppearance(card.icon)}
                title={getText(card.title)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function DesktopTrustCard({
  appearance,
  title,
  description,
}: {
  appearance: TrustAppearance;
  title: string;
  description: string;
}) {
  const Icon = appearance.Icon;

  return (
    <div
      className={`min-w-0 rounded-2xl border p-4 shadow-xl shadow-slate-900/10 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:shadow-2xl motion-reduce:transform-none motion-reduce:transition-none ${appearance.card}`}
    >
      <div
        className={`flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md ${appearance.icon}`}
      >
        <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
      </div>

      <h3 className="mt-3 break-words text-xs font-black text-slate-950">
        {title}
      </h3>

      <p className="mt-1 text-[10px] leading-4 text-slate-600">
        {description}
      </p>
    </div>
  );
}

function MobileTrustCard({
  appearance,
  title,
}: {
  appearance: TrustAppearance;
  title: string;
}) {
  const Icon = appearance.Icon;

  return (
    <div
      className={`min-w-0 rounded-xl border px-2 py-3 text-center shadow-sm transition-[border-color,box-shadow] duration-200 hover:shadow-md ${appearance.card}`}
    >
      <div
        className={`mx-auto flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm ${appearance.icon}`}
      >
        <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
      </div>

      <h3 className="mt-2 break-words text-sm font-black leading-[1.15rem] text-slate-900">
        {title}
      </h3>
    </div>
  );
}