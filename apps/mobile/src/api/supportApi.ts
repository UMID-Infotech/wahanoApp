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
  order?: number;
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
  const data = await apiRequest<FaqsResponse>(
    `/api/faqs?service=${encodeURIComponent(serviceCode)}&channel=mobile`,
  );

  if (!data || !Array.isArray(data.faqs)) {
    throw new Error("Unexpected FAQ response.");
  }

  return data.faqs
    .map((faq, index) => ({
      id: faq.id ?? `faq-${index}`,
      question: pickLocalized(faq.question, DEFAULT_CONTENT_LOCALE),
      answer: pickLocalized(faq.answer, DEFAULT_CONTENT_LOCALE),
    }))
    .filter((faq) => faq.question.length > 0 && faq.answer.length > 0);
}