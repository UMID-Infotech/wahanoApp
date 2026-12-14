//
// FAQs of the Safar Suraksha website. Every FAQ has its question and answer in
// English (en), Hindi (hi) and Hinglish (hinglish).
import { apiRequest } from "./api";

export interface SafarSurakshaFaqText {
  en: string;
  hi: string;
  hinglish: string;
}

export interface SafarSurakshaFaq {
  _id: string;
  id: string; // URL-safe slug
  question: SafarSurakshaFaqText;
  answer: SafarSurakshaFaqText;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface SafarSurakshaFaqInput {
  id?: string; // optional: generated from the English question when omitted / kept when editing
  question: SafarSurakshaFaqText;
  answer: SafarSurakshaFaqText;
}

interface SafarSurakshaFaqListResponse {
  success: boolean;
  faqs: SafarSurakshaFaq[];
}

interface SafarSurakshaFaqResponse {
  success: boolean;
  message?: string;
  faq: SafarSurakshaFaq;
}

// Public — used by the website FAQ section (src/safar-suraksha/sections/SafarSurakshaFaqSection.tsx)
export const getSafarSurakshaFaqs = async (): Promise<SafarSurakshaFaq[]> => {
  const data = await apiRequest<SafarSurakshaFaqListResponse>(
    "/api/safar-suraksha/faqs",
  );

  return data.faqs;
};

// Admin — used by the /admin/faqs table
export const getAdminSafarSurakshaFaqs = async (): Promise<
  SafarSurakshaFaq[]
> => {
  const data = await apiRequest<SafarSurakshaFaqListResponse>(
    "/api/admin/safar-suraksha/faqs",
  );

  return data.faqs;
};

// Admin — one FAQ (pre-fills the edit form). `_id` is the MongoDB document id.
export const getAdminSafarSurakshaFaqById = async (
  _id: string,
): Promise<SafarSurakshaFaq> => {
  const data = await apiRequest<SafarSurakshaFaqResponse>(
    `/api/admin/safar-suraksha/faqs/${encodeURIComponent(_id)}`,
  );

  return data.faq;
};

export const createSafarSurakshaFaq = async (
  input: SafarSurakshaFaqInput,
): Promise<SafarSurakshaFaq> => {
  const data = await apiRequest<SafarSurakshaFaqResponse>(
    "/api/admin/safar-suraksha/faqs",
    {
      method: "POST",
      body: input,
    },
  );

  return data.faq;
};

// `_id` is the MongoDB document id (not the slug `id`)
export const updateSafarSurakshaFaq = async (
  _id: string,
  input: SafarSurakshaFaqInput,
): Promise<SafarSurakshaFaq> => {
  const data = await apiRequest<SafarSurakshaFaqResponse>(
    `/api/admin/safar-suraksha/faqs/${encodeURIComponent(_id)}`,
    {
      method: "PUT",
      body: input,
    },
  );

  return data.faq;
};

// `_id` is the MongoDB document id (not the slug `id`)
export const deleteSafarSurakshaFaq = async (_id: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(
    `/api/admin/safar-suraksha/faqs/${encodeURIComponent(_id)}`,
    {
      method: "DELETE",
    },
  );
};
