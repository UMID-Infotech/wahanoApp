import { apiRequest } from "@/shared/api/api";

// Same shape as { hinglish, hi, en } in plans.json
export interface LocalizedInput {
  hinglish: string;
  hi: string;
  en: string;
}

export type PlanStatus = "active" | "inactive";

export type PlanIconName = "shield" | "medical" | "disability" | "family";

export type PricePeriod = "month" | "quarter" | "year";

export interface PlanHighlight {
  icon: PlanIconName;
  text: LocalizedInput;
}

export interface PlanBenefit {
  id: string;
  title: LocalizedInput;
}

// Same keys as a plan in apps/web/src/features/website/safar-suraksha/data/plans.json, plus what MongoDB adds.
export interface SafarSurakshaPlan {
  purchaseEnabled?: boolean;
  comingSoon?: boolean;
  validityDays?: number;
  purchaseCostPaise?: number;
  _id: string;
  slug: string;
  status: PlanStatus;
  featured: boolean;
  provider: { name: string };
  name: LocalizedInput;
  tagline: LocalizedInput;
  audience: LocalizedInput;
  summary: LocalizedInput;
  image: {
    card: string;
    hero?: string;
  };
  price: {
    amount: number; // price without GST
    gstPercent?: number; // GST rate in percent (missing on very old plans = 0)
    totalAmount?: number; // amount + GST
    currency: string;
    period?: PricePeriod;
    isPlaceholder: boolean;
  };
  highlights: PlanHighlight[];
  benefits: PlanBenefit[];
  ctas: {
    explore: { label: LocalizedInput };
    purchase: { label: LocalizedInput };
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateSafarSurakshaPlanInput {
  validityDays?: number;
  purchaseCostPaise?: number;
  slug?: string;
  status: PlanStatus;
  featured: boolean;
  provider: { name: string };
  name: LocalizedInput;
  tagline: LocalizedInput;
  audience: LocalizedInput;
  summary: LocalizedInput;
  price: {
    amount: number;
    gstPercent: number;
    period?: PricePeriod;
    isPlaceholder: boolean;
  };
  highlights: PlanHighlight[];
  benefits: Array<{ title: LocalizedInput }>;
  ctas: {
    explore: { label: LocalizedInput };
    purchase: { label: LocalizedInput };
  };
}

// Admin "Edit plan" form. Same fields as when adding, plus:
//   removeHero — delete the saved hero image (the card image is used instead)
export interface UpdateSafarSurakshaPlanInput extends CreateSafarSurakshaPlanInput {
  removeHero?: boolean;
}

interface PlanListResponse {
  success: boolean;
  plans: SafarSurakshaPlan[];
}

interface PlanResponse {
  success: boolean;
  message?: string;
  plan: SafarSurakshaPlan;
}

// Public — active plans for the /wahano-safar-suraksha Protection Plans section
export const getSafarSurakshaPlans = async (): Promise<SafarSurakshaPlan[]> => {
  const data = await apiRequest<PlanListResponse>("/api/safar-suraksha/plans");

  return data.plans;
};

// Public — one active plan for the detail page (/safar-suraksha/:slug)
export const getSafarSurakshaPlanBySlug = async (
  slug: string,
): Promise<SafarSurakshaPlan> => {
  const data = await apiRequest<PlanResponse>(
    `/api/safar-suraksha/plans/${encodeURIComponent(slug)}`,
  );

  return data.plan;
};

// Admin — every plan, including inactive ones
export const getAdminSafarSurakshaPlans = async (): Promise<
  SafarSurakshaPlan[]
> => {
  const data = await apiRequest<PlanListResponse>(
    "/api/admin/safar-suraksha/plans",
  );

  return data.plans;
};

// Admin — one plan (pre-fills the edit form). `_id` is the MongoDB document id.
export const getAdminSafarSurakshaPlanById = async (
  _id: string,
): Promise<SafarSurakshaPlan> => {
  const data = await apiRequest<PlanResponse>(
    `/api/admin/safar-suraksha/plans/${encodeURIComponent(_id)}`,
  );

  return data.plan;
};

// Sent as multipart/form-data: the text fields go in one JSON "data" field and the
// images go in "cardImage" (required) and "heroImage" (optional). The server uploads
// the images to ImageKit.
export const createSafarSurakshaPlan = async (
  input: CreateSafarSurakshaPlanInput,
  cardImage: File,
  heroImage: File | null,
): Promise<SafarSurakshaPlan> => {
  const formData = new FormData();

  formData.append("data", JSON.stringify(input));
  formData.append("cardImage", cardImage);

  if (heroImage) {
    formData.append("heroImage", heroImage);
  }

  const data = await apiRequest<PlanResponse>(
    "/api/admin/safar-suraksha/plans",
    {
      method: "POST",
      body: formData,
    },
  );

  return data.plan;
};

// Same multipart format as createSafarSurakshaPlan, but both images are optional:
// send a file only to replace the saved image.
export const updateSafarSurakshaPlan = async (
  _id: string,
  input: UpdateSafarSurakshaPlanInput,
  cardImage: File | null,
  heroImage: File | null,
): Promise<SafarSurakshaPlan> => {
  const formData = new FormData();

  formData.append("data", JSON.stringify(input));

  if (cardImage) {
    formData.append("cardImage", cardImage);
  }

  if (heroImage) {
    formData.append("heroImage", heroImage);
  }

  const data = await apiRequest<PlanResponse>(
    `/api/admin/safar-suraksha/plans/${encodeURIComponent(_id)}`,
    {
      method: "PUT",
      body: formData,
    },
  );

  return data.plan;
};

// `_id` is the MongoDB document id (not the slug)
export const updateSafarSurakshaPlanStatus = async (
  _id: string,
  status: PlanStatus,
): Promise<SafarSurakshaPlan> => {
  const data = await apiRequest<PlanResponse>(
    `/api/admin/safar-suraksha/plans/${_id}/status`,
    {
      method: "PATCH",
      body: { status },
    },
  );

  return data.plan;
};

export const deleteSafarSurakshaPlan = async (_id: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(
    `/api/admin/safar-suraksha/plans/${_id}`,
    {
      method: "DELETE",
    },
  );
};
