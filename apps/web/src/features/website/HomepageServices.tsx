import { CustomPlanIcon } from "@/features/website/safar-suraksha/components/PlanIcon";
import { ArrowRight, Check, ShieldCheck, Star, Layers3 } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import type { Service } from "@/shared/api/serviceMaster";
import type { SafarSurakshaPlan as Plan } from "@/shared/api/safarSurakshaPlanService";
import { useSafarSurakshaText } from "./safar-suraksha/i18n/useSafarSurakshaText";

type Entry = Service & {
  plans: Plan[];
  reviewPlans?: {
    id: string;
    name: string;
    validityDays: number;
    totalAmount: number;
    gstPercent: number;
  }[];
};
function ServiceGlyph({ url, review }: { url: string; review: boolean }) {
  const [failed, mark] = useState("");
  const Fallback = review ? Star : Layers3;
  return /^https?:\/\//i.test(url) && failed !== url ? (
    <img
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      className="size-12 rounded-lg bg-paper object-contain p-1"
      src={url}
      onError={() => mark(url)}
    />
  ) : (
    <Fallback size={34} />
  );
}
export function useCatalogue() {
  return useQuery({
    queryKey: ["website-service-plans"],
    queryFn: async () =>
      (await apiRequest<{ services: Entry[] }>("/api/services?include=plans"))
        .services,
    refetchInterval: 60000,
  });
}
const detail = (s: Entry) =>
  s.code === "SAFAR_SURAKSHA"
    ? "/wahano-safar-suraksha"
    : "/services/" + s.slug;
const explore = { en: "Explore more", hi: "और जानें", hinglish: "Aur dekhein" };
const soon = {
  en: "Coming soon",
  hi: "जल्द आ रहा है",
  hinglish: "Jald aa raha hai",
};
const button =
  "inline-block rounded-xl bg-brand-600 px-5 py-3 font-bold text-paper hover:bg-brand-hover";
export function slidesFor(services: Entry[]) {
  return services
    .filter((s) => s.isActive && s.webVisible && !s.comingSoon)
    .flatMap((s) =>
      s.plans
        .filter(
          (p) =>
            p.showOnHomepageSlider &&
            p.status === "active" &&
            p.image.hero?.trim(),
        )
        .map((p) => ({ s, p })),
    );
}
function Slider({ services }: { services: Entry[] }) {
  const slides = slidesFor(services);
  const count = slides.length;
  const [i, set] = useState(0);
  const [paused, pause] = useState(false);
  const [hover, hold] = useState(false);
  const { getText: t } = useSafarSurakshaText();
  useEffect(() => {
    if (
      count < 2 ||
      paused ||
      hover ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(() => set((v) => (v + 1) % count), 6500);
    return () => window.clearInterval(timer);
  }, [count, paused, hover]);
  const slide = slides[i % count];
  if (!slide) return null;
  const { s, p } = slide;
  return (
    <section
      aria-label={t({
        en: "Featured plans",
        hi: "खास प्लान",
        hinglish: "Featured plans",
      })}
      className="my-5 w-full max-w-none px-4 lg:px-8"
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocusCapture={(e) => {
        if (e.target.matches(":focus-visible")) pause(true);
      }}
    >
      <div className="overflow-hidden rounded-driver-banner bg-brand text-paper shadow-nav-active">
        <div
          key={p._id}
          className="relative isolate overflow-hidden bg-hero-base lg:flex lg:min-h-[clamp(440px,28vw,575px)] lg:items-center"
        >
          <picture className="relative block lg:absolute lg:inset-y-0 lg:right-0 lg:w-[72%]">
            {p.media?.mobileBanner && (
              <source
                media="(max-width: 640px)"
                srcSet={p.media.mobileBanner}
              />
            )}
            <img
              className="block w-full lg:h-full lg:object-cover lg:object-right"
              src={p.image.hero}
              alt={t(p.name)}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-hero-mobile lg:hidden"
            />
          </picture>
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-hero-desktop lg:block"
          />
          <div className="relative bg-brand px-6 pb-8 pt-4 sm:px-10 lg:w-[54%] lg:bg-transparent lg:py-11 lg:pl-[5%]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-highlight">
              <ShieldCheck size={18} aria-hidden="true" />
              {s.name}
            </div>
            <h2 className="mt-4 text-4xl font-black tracking-tight text-white lg:text-[clamp(2.75rem,3.6vw,5rem)] lg:leading-[1.1]">
              {t(p.name)}
            </h2>
            <p className="mt-2 text-lg font-semibold text-brand-200 sm:text-xl">
              {t(p.tagline)}
            </p>
            <p className="mt-4 line-clamp-3 max-w-[64ch] text-sm leading-relaxed text-brand-100 xl:text-base">
              {t(p.summary)}
            </p>
            <ul className="my-6 grid max-w-xl gap-x-4 gap-y-3 text-sm font-semibold sm:grid-cols-2 empty:hidden">
              {p.highlights
                .filter((h) => h.showOnBanner)
                .slice(0, 4)
                .map((h, k) => (
                  <li key={k} className="flex items-center gap-2">
                    <CustomPlanIcon url={h.icon}>
                      {" "}
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-highlight text-brand">
                        <Check aria-hidden="true" size={13} strokeWidth={3} />
                      </span>
                    </CustomPlanIcon>
                    {t(h.text)}
                  </li>
                ))}
            </ul>
            <a
              className="group mt-2 inline-flex items-center gap-4 rounded-full bg-brand-highlight px-6 py-3.5 font-bold text-brand transition-colors hover:bg-paper focus-visible:outline-paper focus-visible:outline-2 focus-visible:outline-offset-4"
              href={
                s.code === "SAFAR_SURAKSHA"
                  ? "/" + p.slug
                  : detail(s) + "#plan-" + p.slug
              }
            >
              {t(p.ctas.explore.label) || t(explore)}{" "}
              <ArrowRight
                aria-hidden="true"
                size={20}
                className="motion-safe:transition-transform group-hover:translate-x-1"
              />
            </a>
          </div>
        </div>
        {count > 1 && (
          <div className="flex items-center justify-center gap-4 border-t border-white/15 py-1 text-white">
            <button
              className="p-3"
              aria-label={t({
                en: "Previous",
                hi: "पिछला",
                hinglish: "Pichhla",
              })}
              onClick={() => set((i + count - 1) % count)}
            >
              ←
            </button>
            <span>
              {(i % count) + 1} / {count}
            </span>
            <button
              className="p-3"
              aria-label={t({ en: "Next", hi: "अगला", hinglish: "Agla" })}
              onClick={() => set((i + 1) % count)}
            >
              →
            </button>
            <button className="p-3 text-sm" onClick={() => pause(!paused)}>
              {paused
                ? t({ en: "Play", hi: "चलाएँ", hinglish: "Play" })
                : t({ en: "Pause", hi: "रोकें", hinglish: "Pause" })}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
export function HomepageServices() {
  const { data = [], isError, isPending, refetch } = useCatalogue();
  const { getText: t } = useSafarSurakshaText();
  if (isPending)
    return <div aria-busy="true" className="h-56 animate-pulse bg-section" />;
  if (isError)
    return (
      <button className="block mx-auto p-6" onClick={() => void refetch()}>
        {t({
          en: "Retry loading services",
          hi: "सेवाएं फिर से लोड करें",
          hinglish: "Services dobara load karein",
        })}
      </button>
    );
  const services = data.filter((s) => s.isActive && s.webVisible);
  if (!services.length) return null;
  return (
    <>
      <Slider services={services} />
      <section id="services" className="w-full px-4 py-8 lg:px-8">
        <h2 className="mb-6 flex items-center gap-3 text-3xl font-black tracking-tight before:h-8 before:w-1.5 before:rounded-full before:bg-brand-highlight">
          {t({
            en: "Our Services",
            hi: "हमारी सेवाएं",
            hinglish: "Hamari Services",
          })}
        </h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => {
            const image = s.plans[0]?.image.card || s.image;
            return (
              <article
                key={s._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-copy-200 bg-paper shadow-sm transition-shadow hover:shadow-lg"
              >
                {image ? (
                  <img
                    loading="lazy"
                    className="aspect-[2/1] w-full bg-brand-50 object-contain"
                    src={image}
                    alt=""
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="relative grid aspect-[2/1] w-full place-items-center overflow-hidden bg-service-cover"
                  >
                    <div className="grid size-16 place-items-center rounded-2xl border border-white/30 bg-white/10 text-brand-highlight shadow-[0_0_0_24px_#ffffff0a,0_0_0_48px_#ffffff08,0_0_0_72px_#ffffff06]">
                      <ServiceGlyph
                        url={s.icon}
                        review={s.code === "REVIEW_RATING"}
                      />
                    </div>
                  </div>
                )}
                <div className="flex flex-1 flex-col items-start gap-3 p-5">
                  <span className="text-xs font-bold text-brand-700">
                    {s.comingSoon
                      ? t(soon)
                      : t({ en: "Active", hi: "सक्रिय", hinglish: "Active" })}
                  </span>
                  <h3 className="text-xl font-bold">{s.name}</h3>
                  <p className="mb-auto line-clamp-3 text-sm leading-relaxed text-copy-600">
                    {s.description || t(s.plans[0]?.summary)}
                  </p>
                  {!s.comingSoon && (
                    <a className="font-bold text-brand-700" href={detail(s)}>
                      {t(explore)} →
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
export function PlanExtras({ plan: p }: { plan: Plan }) {
  const { getText: t } = useSafarSurakshaText();
  const video = p.media?.webVideo;
  return (
    <>
      {t(p.longDescription) && (
        <p className="my-5 whitespace-pre-line">{t(p.longDescription)}</p>
      )}
      {video &&
        /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/.test(video) && (
          <a
            className="my-6 block font-bold text-brand-700"
            href={video}
            target="_blank"
            rel="noopener noreferrer"
          >
            {p.media?.webThumbnail && (
              <img
                className="mb-2 w-full max-w-xl rounded-xl"
                loading="lazy"
                src={p.media.webThumbnail}
                alt=""
              />
            )}
            ▶{" "}
            {t({
              en: "Watch tutorial",
              hi: "वीडियो देखें",
              hinglish: "Video dekhein",
            })}
          </a>
        )}
    </>
  );
}
export function ServiceOffers({ service: s }: { service: Entry }) {
  const { getText: t } = useSafarSurakshaText();
  useEffect(() => {
    const id = location.hash.slice(1);
    if (id.startsWith("plan-")) document.getElementById(id)?.scrollIntoView();
  }, [s.slug]);
  if (s.comingSoon) return null;
  const path =
    s.code === "REVIEW_RATING"
      ? "/driver/subscriptions"
      : s.badgeRequests
        ? "/driver/verification"
        : null;
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4">
      {s.plans.map((p) => (
        <article
          key={p._id}
          id={"plan-" + p.slug}
          className="scroll-mt-24 space-y-4 rounded-2xl border border-copy-200 bg-paper p-6"
        >
          {p.image.hero && (
            <img
              src={p.image.hero}
              className="max-h-96 w-full object-contain"
              alt=""
            />
          )}
          <h2 className="text-2xl font-bold">{t(p.name)}</h2>
          <p>{t(p.tagline)}</p>
          {p.image.card && (
            <img
              className="max-h-60 max-w-full rounded-xl"
              alt=""
              src={p.image.card}
            />
          )}
          <p>{t(p.summary)}</p>
          <PlanExtras plan={p} />
          {s.code !== "REVIEW_RATING" && (
            <p className="font-bold">
              {p.price.isPlaceholder ||
              !p.validityDays ||
              p.price.totalAmount == null ||
              !Number.isFinite(p.price.totalAmount)
                ? "Price unavailable"
                : "₹" +
                  p.price.totalAmount.toLocaleString("en-IN") +
                  " · " +
                  p.validityDays +
                  " days"}
            </p>
          )}
          <ul>
            {p.highlights.map((h, i) => (
              <li key={i}>
                <CustomPlanIcon url={h.icon}>✓</CustomPlanIcon> {t(h.text)}
              </li>
            ))}
          </ul>
          <ul className="list-inside list-disc">
            {p.benefits.map((b, i) => (
              <li key={i} className={b.icon ? "list-none" : undefined}>
                {b.icon && <CustomPlanIcon url={b.icon}>•</CustomPlanIcon>}{" "}
                {t(b.title)}
              </li>
            ))}
          </ul>
          {s.code === "SAFAR_SURAKSHA" && (
            <a className={button} href={"/" + p.slug}>
              {t(explore)}
            </a>
          )}
        </article>
      ))}
      {s.code === "REVIEW_RATING" && (
        <section className="space-y-3 rounded-2xl border border-copy-200 bg-paper p-6">
          <h2 className="text-xl font-bold">Subscription plans</h2>
          {s.reviewPlans?.length ? (
            s.reviewPlans.map((rate) => (
              <p key={rate.id} className="font-medium">
                {rate.name} · {rate.validityDays} days · ₹
                {rate.totalAmount.toLocaleString("en-IN")}{" "}
                {rate.gstPercent > 0 ? "(incl. GST)" : ""}
              </p>
            ))
          ) : (
            <p>Price unavailable</p>
          )}
        </section>
      )}
      {path &&
        (s.purchaseEnabled || s.badgeRequests) &&
        (s.code !== "REVIEW_RATING" || !!s.reviewPlans?.length) && (
          <a className={button} href={path}>
            {t({
              en: "Continue to driver dashboard",
              hi: "ड्राइवर डैशबोर्ड पर जाएँ",
              hinglish: "Driver dashboard par jaayein",
            })}{" "}
            →
          </a>
        )}
    </div>
  );
}
