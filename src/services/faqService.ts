// wahano-insurance/src/services/faqService.ts
import { apiRequest } from "./api";

// Same keys as an item in src/data/faqs.json, plus what MongoDB adds.
export interface Faq {
  _id: string;
  id: string;
  question: string;
  answer: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFaqInput {
  id?: string;
  question: string;
  answer: string;
}

// Admin "Edit FAQ" form: same fields as adding. A blank `id` keeps the current one.
export type UpdateFaqInput = CreateFaqInput;

interface FaqListResponse {
  success: boolean;
  faqs: Faq[];
}

interface FaqResponse {
  success: boolean;
  message?: string;
  faq: Faq;
}

// Public — used by the website FAQ section
export const getFaqs = async (): Promise<Faq[]> => {
  const data = await apiRequest<FaqListResponse>("/api/faqs");

  return data.faqs;
};

// Admin — used by the admin FAQ table
export const getAdminFaqs = async (): Promise<Faq[]> => {
  const data = await apiRequest<FaqListResponse>("/api/admin/faqs");

  return data.faqs;
};

// Admin — one FAQ (pre-fills the edit form). `_id` is the MongoDB document id.
export const getAdminFaqById = async (_id: string): Promise<Faq> => {
  const data = await apiRequest<FaqResponse>(`/api/admin/faqs/${encodeURIComponent(_id)}`);

  return data.faq;
};

export const createFaq = async (input: CreateFaqInput): Promise<Faq> => {
  const data = await apiRequest<FaqResponse>("/api/admin/faqs", {
    method: "POST",
    body: input,
  });

  return data.faq;
};

// `_id` is the MongoDB document id (not the slug `id`)
export const updateFaq = async (_id: string, input: UpdateFaqInput): Promise<Faq> => {
  const data = await apiRequest<FaqResponse>(`/api/admin/faqs/${encodeURIComponent(_id)}`, {
    method: "PUT",
    body: input,
  });

  return data.faq;
};

// `_id` is the MongoDB document id (not the slug `id`)
export const deleteFaq = async (_id: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(`/api/admin/faqs/${_id}`, {
    method: "DELETE",
  });
};