import { useState } from "react";
import {
  resolveTerms,
  termLanguages,
  type Website,
  type GlobalTerms,
  type TermLocale,
  type TermsAcceptance,
} from "@/shared/api/website";
import { ServiceOffers, useCatalogue } from "./HomepageServices";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";

import { useSafarSurakshaText } from "./safar-suraksha/i18n/useSafarSurakshaText";
import { SafarSurakshaHeader } from "./safar-suraksha/components/SafarSurakshaHeader";
import { SafarSurakshaFooter } from "./safar-suraksha/components/SafarSurakshaFooter";
function useWebsite() {
  return useQuery({
    queryKey: ["website-content"],
    queryFn: () => apiRequest<Website>("/api/website"),
    refetchInterval: 60000,
    refetchOnMount: "always",
  });
}
export function Promotions({ serviceId }: { serviceId?: string }) {
  const { data } = useWebsite();
  const { getText } = useSafarSurakshaText();
  return (
    data?.banners.map((b) => {
      if (
        serviceId
          ? b.service !== serviceId || b.placement !== "service"
          : b.placement === "service"
      )
        return null;
      const service = data.services.find((s) => s._id === b.service);
      if (!service) return null;
      return (
        <aside key={b._id} className="mx-auto my-5 max-w-6xl px-4">
          <div className="overflow-hidden rounded-2xl border border-brand-100 bg-paper shadow-sm">
            <picture>
              {b.mobileImage && (
                <source media="(max-width: 640px)" srcSet={b.mobileImage} />
              )}
              <img
                className="max-h-96 w-full bg-brand-50 object-contain"
                src={b.image}
                alt={b.title}
              />
            </picture>
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <h2 className="font-bold text-ink">{b.title}</h2>
              <a
                href={b.link || "/services/" + service.slug}
                className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-paper hover:bg-brand-hover"
              >
                {b.cta ||
                  getText({
                    en: "View details",
                    hi: "विवरण देखें",
                    hinglish: "Details dekhein",
                  })}{" "}
                →
              </a>
            </div>
          </div>
        </aside>
      );
    }) ?? null
  );
}
export function ServiceCopy({
  slug,
  checkout = false,
}: {
  slug?: string;
  checkout?: boolean;
}) {
  const { data } = useWebsite();
  const { getText, language } = useSafarSurakshaText();
  const terms = useGlobalTerms();
  const service = data?.services.find((s) =>
    slug ? s.slug === slug : s.code === "SAFAR_SURAKSHA",
  );
  if (!service || !data) return null;
  const all = data.content.filter((c) => c.service === service._id);
  const copy = all.find((c) => c.locale === language),
    fallback = all.find((c) => c.locale === "en") ?? all[0];
  const blocks = [
    [
      getText({ en: "Features", hi: "विशेषताएँ", hinglish: "Features" }),
      checkout
        ? null
        : copy?.features?.length
          ? copy.features
          : fallback?.features,
    ],
    [
      getText({ en: "Benefits", hi: "लाभ", hinglish: "Benefits" }),
      checkout
        ? null
        : copy?.benefits?.length
          ? copy.benefits
          : fallback?.benefits,
    ],
    [
      getText({ en: "Instructions", hi: "निर्देश", hinglish: "Instructions" }),
      copy?.instructions || fallback?.instructions,
    ],
    [
      getText({
        en: "Terms & conditions",
        hi: "नियम और शर्तें",
        hinglish: "Terms & conditions",
      }),
      checkout ? null : resolveTerms(terms.data?.current, language)?.text,
    ],
  ] as const;
  return (
    <>
      {!checkout && <Promotions serviceId={service._id} />}
      <div className="mx-auto max-w-5xl space-y-3 px-4">
        {!checkout && (copy?.promotion || fallback?.promotion) && (
          <p className="whitespace-pre-line rounded-xl bg-brand-50 p-5 font-semibold text-brand-800">
            {copy?.promotion || fallback?.promotion}
          </p>
        )}
        {blocks.map(([title, value]) =>
          value?.length ? (
            <details
              className="rounded-xl border border-copy-200 bg-paper px-5 py-4 text-ink"
              key={title}
            >
              <summary className="cursor-pointer font-bold">{title}</summary>
              {typeof value === "string" ? (
                <p className="mt-3 whitespace-pre-wrap break-words leading-7">
                  {value}
                </p>
              ) : (
                <ul className="mt-3 list-disc space-y-2 pl-6">
                  {value.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              )}
            </details>
          ) : null,
        )}
      </div>
    </>
  );
}
export function Detail({ slug }: { slug: string }) {
  const { data, isPending, isError } = useCatalogue();
  const s = data?.find((item) => item.slug === slug);
  const { getText } = useSafarSurakshaText();
  return (
    <>
      <SafarSurakshaHeader />
      <main className="min-h-[60vh] bg-section py-10 text-ink">
        {s ? (
          <>
            <section className="mx-auto mb-6 max-w-5xl space-y-4 px-4">
              <a className="text-sm text-brand-700" href="/">
                ← {getText({ en: "Home", hinglish: "Home", hi: "होम" })}
              </a>
              <h1 className="text-3xl font-bold">{s.name}</h1>
              {s.image && (
                <img
                  src={s.image}
                  className="max-h-72 rounded-xl"
                  alt={s.name}
                />
              )}
              <p>{s.description}</p>
              {!s.plans.length && s.pricePaise !== undefined && (
                <p className="text-lg font-semibold">
                  ₹{(s.pricePaise / 100).toLocaleString("en-IN")}
                  {s.gstPercent ? " + " + s.gstPercent + "% GST" : ""}
                  {s.validityDays ? " · " + s.validityDays + " days" : ""}
                </p>
              )}
              {s.comingSoon ? (
                <strong>Coming soon</strong>
              ) : (
                s.code === "SAFAR_SURAKSHA" && (
                  <a
                    className="inline-block rounded-xl bg-brand-600 px-5 py-3 font-semibold text-paper"
                    href="/wahano-safar-suraksha#wahano-safar-suraksha-plans"
                  >
                    {getText({
                      en: "View plans",
                      hi: "प्लान देखें",
                      hinglish: "Plans dekhein",
                    })}
                  </a>
                )
              )}
            </section>
            <ServiceOffers service={s} />
            <ServiceCopy slug={slug} />
          </>
        ) : (
          <p className="p-10 text-center">
            {isPending
              ? "Loading…"
              : isError
                ? "Unable to load service."
                : "Service unavailable."}
          </p>
        )}
      </main>
      <SafarSurakshaFooter />
    </>
  );
}

function useGlobalTerms() {
  return useQuery({
    queryKey: ["global-terms"],
    queryFn: () =>
      apiRequest<{ current: GlobalTerms | null }>("/api/website/terms"),
    refetchOnMount: "always",
    refetchInterval: 60000,
    retry: 1,
  });
}

export function usePaymentTerms(
  initial: TermLocale = "en",
  code = "SAFAR_SURAKSHA",
) {
  const resource = useGlobalTerms();
  const [choice, choose] = useState<TermLocale>();
  const [accepted, setAccepted] = useState<TermsAcceptance>();
  const requested = choice ?? initial;
  const terms = resolveTerms(resource.data?.current, requested);
  const policy = resource.data?.current?.serviceTerms?.find(
    (p) => p.active && p.code === code && p.en.trim(),
  );
  const valid = !!terms && !resource.isError && !resource.isFetching;
  const value =
    valid &&
    accepted?.version === terms.version &&
    accepted.locale === terms.locale &&
    accepted.serviceId === policy?.serviceId
      ? accepted
      : undefined;
  const field = (
    <section className="my-4 space-y-3 rounded-xl border bg-card p-4 text-sm text-foreground">
      <div className="flex flex-wrap gap-2">
        {termLanguages.map((l) => (
          <button
            type="button"
            key={l.id}
            aria-pressed={requested === l.id}
            className="rounded-md border px-3 py-2 aria-pressed:bg-muted"
            onClick={() => {
              choose(l.id);
              setAccepted(undefined);
            }}
          >
            {l.label}
          </button>
        ))}
      </div>
      {terms && !resource.isError ? (
        <>
          <details>
            <summary className="cursor-pointer font-semibold underline">
              Read Payment Terms &amp; Conditions · Version {terms.version}
              {terms.locale !== requested ? " · English fallback" : ""}
            </summary>
            <p className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap break-words">
              {terms.text}
            </p>
          </details>
          {policy && (
            <details>
              <summary className="cursor-pointer font-semibold underline">
                Service Terms &amp; Conditions · {policy.name}
                {!policy[terms.locale] ? " · English fallback" : ""}
              </summary>
              <p className="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap break-words">
                {policy[terms.locale] || policy.en}
              </p>
            </details>
          )}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!!value}
              disabled={!valid}
              onChange={(e) =>
                setAccepted(
                  e.target.checked
                    ? {
                        accepted: true,
                        ...(policy ? { serviceId: policy.serviceId } : {}),
                        version: terms.version,
                        locale: terms.locale,
                      }
                    : undefined,
                )
              }
            />
            I have read and agree to the Payment Terms &amp; Conditions
            {policy ? " and Service Terms & Conditions" : ""}.
          </label>
        </>
      ) : (
        <p role="status">
          {resource.isPending
            ? "Checking terms…"
            : "Terms unavailable. Payment cannot start."}
        </p>
      )}
      <button
        className="underline"
        type="button"
        disabled={resource.isFetching}
        onClick={() => void resource.refetch()}
      >
        Refresh terms
      </button>
    </section>
  );
  return { field, value, reset: () => setAccepted(undefined) };
}
