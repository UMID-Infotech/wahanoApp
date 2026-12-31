import { apiRequest } from "./apiClient";

export const legalLocales = [
  { id: "en", label: "English" },
  { id: "hi", label: "Hindi" },
  { id: "hinglish", label: "Hinglish" },
] as const;
export type LegalLocale = (typeof legalLocales)[number]["id"];
export const EMPTY_TERMS = "No terms have been published yet.";

export function legalLocale(value?: string): LegalLocale {
  return legalLocales.find((l) => l.id === value)?.id ?? "en";
}

type ServicePolicy = Record<LegalLocale, string> & {
  serviceId: string;
  code: string;
  name: string;
  active: boolean;
};
export type GlobalTerms = Record<LegalLocale, string> & {
  serviceTerms?: ServicePolicy[];
  _id: number;
  publishedAt: string;
};
export type TermsAcceptance = {
  accepted: true;
  serviceId?: string;
  version: number;
  locale: LegalLocale;
};
export async function fetchGlobalTerms(): Promise<GlobalTerms[]> {
  const { current } = await apiRequest<{ current: GlobalTerms | null }>(
    "/api/website/terms",
  );
  if (current === null) return [];
  if (
    !current ||
    !Number.isSafeInteger(current._id) ||
    current._id < 1 ||
    !current.en?.trim()
  )
    throw Error("Unable to read published terms.");
  return [current];
}
export function applicableTerms(
  rows: GlobalTerms[],
  requested: LegalLocale,
  service?: string,
) {
  const current = rows[0];
  if (rows.length !== 1 || !current?.en?.trim()) return;
  const locale = current[requested]?.trim() ? requested : "en";
  const policy = current.serviceTerms?.find(
    (p) =>
      p.active &&
      p.en.trim() &&
      (p.serviceId === service || p.code === service),
  );
  return {
    version: current._id,
    locale,
    text: current[locale],
    ...(policy ? { policy } : {}),
  };
}
export type TermsSnapshot = NonNullable<ReturnType<typeof applicableTerms>>;
export function sameTerms(a?: TermsSnapshot, b?: TermsSnapshot) {
  return (
    !!a &&
    !!b &&
    a.version === b.version &&
    a.locale === b.locale &&
    a.policy?.serviceId === b.policy?.serviceId &&
    a.text === b.text
  );
}
