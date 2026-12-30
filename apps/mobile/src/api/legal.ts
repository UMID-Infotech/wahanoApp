import { apiRequest } from "./apiClient";
import type { ApiService, Service } from "../types/Service";

export const legalLocales = [
  { id: "en", label: "English" },
  { id: "hi", label: "Hindi" },
  { id: "hinglish", label: "Hinglish" },
] as const;
export type LegalLocale = (typeof legalLocales)[number]["id"];
export type LegalService = Service & {
  versions: Partial<Record<LegalLocale, string>>;
  terms: Partial<Record<LegalLocale, string>>;
};
export type LegalSelector = { id: string } | { slug: string };
export const EMPTY_TERMS = "No terms have been published yet.";

export function legalLocale(value?: string): LegalLocale {
  return legalLocales.find((l) => l.id === value)?.id ?? "en";
}

type WebsiteContent = {
  service: string;
  locale: string;
  updatedAt?: string;
  termsActive?: boolean;
  terms?: string;
};
type WebsiteResponse = { services: ApiService[]; content: WebsiteContent[] };

export function publishedLegalServices(data: WebsiteResponse): LegalService[] {
  if (!Array.isArray(data?.services) || !Array.isArray(data?.content))
    throw Error("Unable to read published terms.");
  const payment = {
    _id: "payment",
    slug: "payment",
    name: "Payment Terms & Conditions",
    code: "PAYMENT",
  };
  return (
    [
      ...data.services,
      ...(data.content.some((c) => c.service === "payment") ? [payment] : []),
    ] as ApiService[]
  )
    .filter((s) => s._id && s.name && s.slug)
    .map((s) => {
      const versions: LegalService["versions"] = {};
      const terms: LegalService["terms"] = {};
      for (const { id } of legalLocales) {
        const matches = data.content.filter(
          (c) => c.service === s._id && c.locale === id,
        );
        const text = matches.length === 1 ? matches[0]?.terms : undefined;
        if (
          typeof text === "string" &&
          text.trim() &&
          matches[0]?.termsActive !== false
        ) {
          terms[id] = text;
          versions[id] = matches[0]?.updatedAt;
        }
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
        versions,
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
  const matches = services.filter(
    (s) =>
      s.id !== "payment" &&
      ("id" in selector ? s.id === selector.id : s.slug === selector.slug),
  );
  const service = matches.length === 1 ? matches[0] : undefined;
  const text = service?.terms[locale];
  const payment = services.find((s) => s.id === "payment");
  const paymentText = payment?.terms[locale],
    paymentVersion = payment?.versions[locale],
    serviceVersion = service?.versions[locale];
  return service && paymentText && paymentVersion && (!text || serviceVersion)
    ? {
        serviceId: service.id,
        locale,
        text,
        paymentText,
        paymentVersion,
        serviceVersion,
      }
    : undefined;
}
export type PaymentAcceptance = Pick<
  TermsSnapshot,
  "serviceId" | "locale" | "paymentVersion" | "serviceVersion"
> & { accepted: boolean };
export type TermsSnapshot = NonNullable<ReturnType<typeof applicableTerms>>;
export function sameTerms(a?: TermsSnapshot, b?: TermsSnapshot): boolean {
  return (
    !!a &&
    !!b &&
    a.serviceId === b.serviceId &&
    a.locale === b.locale &&
    a.paymentText === b.paymentText &&
    a.paymentVersion === b.paymentVersion &&
    a.serviceVersion === b.serviceVersion &&
    a.text === b.text
  );
}
