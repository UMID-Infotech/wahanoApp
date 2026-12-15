//
// General and service FAQs. Every FAQ has its question and answer in
// English (en), Hindi (hi) and Hinglish (hinglish).
import { apiRequest } from "./api";

export interface FaqText {
  en: string;
  hi: string;
  hinglish: string;
}

export interface Faq {
  serviceId: string | null;
  isActive: boolean;
  _id: string;
  id: string; // URL-safe slug
  question: FaqText;
  answer: FaqText;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface FaqInput {
  serviceId: string | null;
  isActive: boolean;
  order?: number;
  id?: string; // optional: generated from the English question when omitted / kept when editing
  question: FaqText;
  answer: FaqText;
}

interface FaqListResponse {
  success: boolean;
  faqs: Faq[];
}

interface FaqResponse {
  success: boolean;
  message?: string;
  faq: Faq;
}

// Public — used by the website FAQ section (apps/web/src/features/website/safar-suraksha/sections/SafarSurakshaFaqSection.tsx)
export const getFaqs = async (service?: string): Promise<Faq[]> => {
  const data = await apiRequest<FaqListResponse>(
    service
      ? "/api/faqs?service=" + encodeURIComponent(service)
      : "/api/faqs?localized=true",
  );

  return data.faqs;
};

// Admin — used by the /admin/faqs table
export const getAdminFaqs = async (): Promise<Faq[]> => {
  const data = await apiRequest<FaqListResponse>("/api/admin/faqs");

  return data.faqs;
};

// Admin — one FAQ (pre-fills the edit form). `_id` is the MongoDB document id.
export const getAdminFaqById = async (_id: string): Promise<Faq> => {
  const data = await apiRequest<FaqResponse>(
    `/api/admin/faqs/${encodeURIComponent(_id)}`,
  );

  return data.faq;
};

export const createFaq = async (input: FaqInput): Promise<Faq> => {
  const data = await apiRequest<FaqResponse>("/api/admin/faqs", {
    method: "POST",
    body: input,
  });

  return data.faq;
};

// `_id` is the MongoDB document id (not the slug `id`)
export const updateFaq = async (_id: string, input: FaqInput): Promise<Faq> => {
  const data = await apiRequest<FaqResponse>(
    `/api/admin/faqs/${encodeURIComponent(_id)}`,
    {
      method: "PUT",
      body: input,
    },
  );

  return data.faq;
};

// `_id` is the MongoDB document id (not the slug `id`)
export const deleteFaq = async (_id: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(
    `/api/admin/faqs/${encodeURIComponent(_id)}`,
    {
      method: "DELETE",
    },
  );
};
