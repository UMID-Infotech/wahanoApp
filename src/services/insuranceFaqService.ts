// wahano-insurance/src/services/insuranceFaqService.ts
//
// FAQs of the insurance website. Every FAQ has its question and answer in
// English (en), Hindi (hi) and Hinglish (hinglish).
import { apiRequest } from "./api";

export interface InsuranceFaqText {
  en: string;
  hi: string;
  hinglish: string;
}

export interface InsuranceFaq {
  _id: string;
  id: string; // URL-safe slug
  question: InsuranceFaqText;
  answer: InsuranceFaqText;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface InsuranceFaqInput {
  id?: string; // optional: generated from the English question when omitted / kept when editing
  question: InsuranceFaqText;
  answer: InsuranceFaqText;
}

interface InsuranceFaqListResponse {
  success: boolean;
  faqs: InsuranceFaq[];
}

interface InsuranceFaqResponse {
  success: boolean;
  message?: string;
  faq: InsuranceFaq;
}

// Public — used by the website FAQ section (src/insurance/sections/InsuranceFaqSection.tsx)
export const getInsuranceFaqs = async (): Promise<InsuranceFaq[]> => {
  const data = await apiRequest<InsuranceFaqListResponse>(
    "/api/insurance-faqs",
  );

  return data.faqs;
};

// Admin — used by the /admin/faqs table
export const getAdminInsuranceFaqs = async (): Promise<InsuranceFaq[]> => {
  const data = await apiRequest<InsuranceFaqListResponse>(
    "/api/admin/insurance-faqs",
  );

  return data.faqs;
};

// Admin — one FAQ (pre-fills the edit form). `_id` is the MongoDB document id.
export const getAdminInsuranceFaqById = async (
  _id: string,
): Promise<InsuranceFaq> => {
  const data = await apiRequest<InsuranceFaqResponse>(
    `/api/admin/insurance-faqs/${encodeURIComponent(_id)}`,
  );

  return data.faq;
};

export const createInsuranceFaq = async (
  input: InsuranceFaqInput,
): Promise<InsuranceFaq> => {
  const data = await apiRequest<InsuranceFaqResponse>(
    "/api/admin/insurance-faqs",
    {
      method: "POST",
      body: input,
    },
  );

  return data.faq;
};

// `_id` is the MongoDB document id (not the slug `id`)
export const updateInsuranceFaq = async (
  _id: string,
  input: InsuranceFaqInput,
): Promise<InsuranceFaq> => {
  const data = await apiRequest<InsuranceFaqResponse>(
    `/api/admin/insurance-faqs/${encodeURIComponent(_id)}`,
    {
      method: "PUT",
      body: input,
    },
  );

  return data.faq;
};

// `_id` is the MongoDB document id (not the slug `id`)
export const deleteInsuranceFaq = async (_id: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(
    `/api/admin/insurance-faqs/${encodeURIComponent(_id)}`,
    {
      method: "DELETE",
    },
  );
};
