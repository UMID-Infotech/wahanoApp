import type { Copy } from "@/shared/api/website";
import type { Service } from "@/shared/api/serviceMaster";

export const termLanguages = [
  { id: "en", label: "English" },
  { id: "hi", label: "Hindi" },
  { id: "hinglish", label: "Hinglish" },
] as const;
export type TermLocale = (typeof termLanguages)[number]["id"];
export const serviceContentPath = "/api/admin/service-content";

export function selectedService(services: Service[], selected: string) {
  return (
    services.find((s) => s._id === selected)?._id ?? services[0]?._id ?? ""
  );
}

export function findTerms(
  content: Copy[],
  service: string,
  locale: TermLocale,
) {
  const matches = content.filter(
    (c) => c.service === service && c.locale === locale,
  );
  return matches.length === 1 ? matches[0] : undefined;
}

export function savedTermsRows(
  services: Pick<Service, "_id" | "name">[],
  content: Copy[],
) {
  return services.flatMap((service) =>
    termLanguages.flatMap((language) => {
      const row = findTerms(content, service._id, language.id);
      return row?.terms?.trim() ? [{ service, language, row }] : [];
    }),
  );
}

type Request = (
  path: string,
  options?: { method?: "GET" | "PUT"; body?: unknown },
) => Promise<unknown>;

function contentList(value: unknown): Copy[] {
  const rows = (value as { content?: unknown } | null)?.content;
  if (!Array.isArray(rows))
    throw Error("Saved terms could not be loaded. Refresh and try again.");
  return rows as Copy[];
}

export async function fetchTerms(request: Request): Promise<Copy[]> {
  return contentList(await request(serviceContentPath));
}

// The same service/locale is read back from the admin API after the write.
// Never show a success message solely because the HTTP request returned 2xx.
export async function saveAndVerifyTerms(
  request: Request,
  service: string,
  locale: TermLocale,
  terms: string,
  termsActive?: boolean,
): Promise<Copy[]> {
  const normalized = terms.trim();
  if (
    !service ||
    !termLanguages.some((l) => l.id === locale) ||
    !normalized ||
    normalized.length > 30000
  )
    throw Error(
      "Select a service and enter its terms (maximum 30,000 characters).",
    );
  const result = (await request(
    serviceContentPath + "/" + encodeURIComponent(service),
    {
      method: "PUT",
      body: {
        section: "terms",
        locale,
        terms: normalized,
        ...(termsActive === undefined ? {} : { termsActive }),
      },
    },
  )) as { content?: Copy } | null;
  const confirmed = result?.content;
  if (
    !confirmed?._id ||
    confirmed.service !== service ||
    confirmed.locale !== locale ||
    confirmed.terms !== normalized
  )
    throw Error(
      "Save response could not be verified. Refresh saved terms before retrying.",
    );
  let rows: Copy[];
  try {
    rows = await fetchTerms(request);
  } catch {
    throw Error(
      "The save was accepted, but the saved record could not be read back. Refresh to confirm before retrying.",
    );
  }
  const saved = findTerms(rows, service, locale);
  if (
    saved?._id !== confirmed._id ||
    saved.terms !== normalized ||
    (termsActive !== undefined && saved.termsActive !== termsActive)
  )
    throw Error(
      "The saved terms could not be confirmed. Refresh and review the existing record before retrying.",
    );
  return rows;
}
