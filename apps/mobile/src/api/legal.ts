import { apiRequest } from "./apiClient";
import type { ApiService, Service } from "../types/Service";

export const legalLocales = [
  { id: "en", label: "English" },
  { id: "hi", label: "Hindi" },
  { id: "hinglish", label: "Hinglish" },
] as const;
export type LegalLocale = (typeof legalLocales)[number]["id"];
export type LegalService = Service & {
  terms: Partial<Record<LegalLocale, string>>;
};
export type LegalSelector = { id: string } | { slug: string };
export const EMPTY_TERMS = "No terms have been published yet.";

export function legalLocale(value?: string): LegalLocale {
  return legalLocales.find((l) => l.id === value)?.id ?? "en";
}

type WebsiteContent = { service: string; locale: string; terms?: string };
type WebsiteResponse = { services: ApiService[]; content: WebsiteContent[] };

export function publishedLegalServices(data: WebsiteResponse): LegalService[] {
  if (!Array.isArray(data?.services) || !Array.isArray(data?.content))
    throw Error("Unable to read published terms.");
  return data.services
    .filter((s) => s._id && s.name && s.slug)
    .map((s) => {
      const terms: LegalService["terms"] = {};
      for (const { id } of legalLocales) {
        const matches = data.content.filter(
          (c) => c.service === s._id && c.locale === id,
        );
        const text = matches.length === 1 ? matches[0]?.terms : undefined;
        if (typeof text === "string" && text.trim()) terms[id] = text;
      }
      return {
        id: s._id,
        slug: s.slug!,
        name: s.name!,
        code: s.code ?? "",
        icon: s.icon ?? "",
        description: s.description ?? "",
        image: s.image ?? "",
        displayOrder: s.displayOrder ?? 0,
        terms,
      };
    });
}

export async function fetchLegalServices(): Promise<LegalService[]> {
  return publishedLegalServices(
    await apiRequest<WebsiteResponse>("/api/website?channel=mobile"),
  );
}

// Never fall back to another service or language for payment consent.
export function applicableTerms(
  services: LegalService[],
  selector: LegalSelector,
  locale: LegalLocale,
) {
  const matches = services.filter((s) =>
    "id" in selector ? s.id === selector.id : s.slug === selector.slug,
  );
  const service = matches.length === 1 ? matches[0] : undefined;
  const text = service?.terms[locale];
  return service && text ? { serviceId: service.id, locale, text } : undefined;
}
export type TermsSnapshot = NonNullable<ReturnType<typeof applicableTerms>>;
export function sameTerms(a?: TermsSnapshot, b?: TermsSnapshot): boolean {
  return (
    !!a &&
    !!b &&
    a.serviceId === b.serviceId &&
    a.locale === b.locale &&
    a.text === b.text
  );
}
