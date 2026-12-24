// apps/mobile/src/api/supportApi.ts
import type { ServiceFaq } from "../types/ServiceDetails";
import { pickLocalized, type LocalizedText } from "../utils/localizedText";
import { DEFAULT_CONTENT_LOCALE } from "../constants/homeConstants";
import { apiRequest } from "./apiClient";

// One FAQ of GET /api/faqs?service=<code>, only the fields the app reads.
interface ApiFaq {
  id?: string;
  question?: LocalizedText;
  answer?: LocalizedText;
  serviceName?: string;
  serviceCode?: string;
}

interface FaqsResponse {
  success: boolean;
  faqs: ApiFaq[];
}

// Active FAQs Admin published for one service, on the mobile channel.
// `serviceCode` is the service code, for example "SAFAR_SURAKSHA".
// The server order (Admin "order") is kept.
export async function fetchServiceFaqs(
  serviceCode: string,
): Promise<ServiceFaq[]> {
  return loadFaqs(`service=${encodeURIComponent(serviceCode)}`);
}

export interface MobileFaq extends ServiceFaq {
  serviceName?: string;
  serviceCode?: string;
}

export async function fetchMobileFaqs(slug?: string) {
  const rows = await loadFaqs(
    slug === undefined
      ? "scope=all"
      : `serviceSlug=${encodeURIComponent(slug)}`,
  );
  // Older servers may return General FAQs for an unknown query parameter.
  return slug === undefined ? rows : rows.filter((row) => !!row.serviceCode);
}

async function loadFaqs(query: string): Promise<MobileFaq[]> {
  const data = await apiRequest<FaqsResponse>(
    `/api/faqs?${query}&channel=mobile&localized=true`,
  );

  if (!data || !Array.isArray(data.faqs)) {
    throw new Error("Unexpected FAQ response.");
  }

  return data.faqs
    .map((faq, index) => ({
      id: faq.id ?? `faq-${index}`,
      serviceName: faq.serviceName,
      serviceCode: faq.serviceCode,
      question: pickLocalized(faq.question, DEFAULT_CONTENT_LOCALE),
      answer: pickLocalized(faq.answer, DEFAULT_CONTENT_LOCALE),
    }))
    .filter((faq) => faq.question.length > 0 && faq.answer.length > 0);
}
