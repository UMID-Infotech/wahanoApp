import { apiRequest } from "@/shared/api/api";

// Same shape as { hinglish, hi, en } in plans.json
export interface LocalizedInput {
  hinglish: string;
  hi: string;
  en: string;
}

export type PlanStatus = "active" | "inactive";

export type PlanIconName =
  | "shield"
  | "medical"
  | "disability"
  | "family"
  | `https://${string}`;

export type PricePeriod = "month" | "quarter" | "year";

export interface PlanHighlight {
  showOnBanner?: boolean;
  icon: PlanIconName;
  text: LocalizedInput;
}

export interface PlanBenefit {
  icon?: string;
  id: string;
  title: LocalizedInput;
}

// Same keys as a plan in apps/web/src/features/website/safar-suraksha/data/plans.json, plus what MongoDB adds.
export type MediaKey =
  | "webThumbnail"
  | "mobileThumbnail"
  | "mobileCard"
  | "mobileBanner";
export type MediaFiles = Partial<Record<MediaKey, File>>;
export interface SafarSurakshaPlan {
  serviceId?: string;
  providerPlanId?: number;
  serviceCode?: string;
  media?: Partial<Record<MediaKey | "webVideo" | "mobileVideo", string>>;
  longDescription?: LocalizedInput;
  purchaseEnabled?: boolean;
  comingSoon?: boolean;
  validityDays?: number;
  purchaseCostPaise?: number;
  _id: string;
  slug: string;
  status: PlanStatus;
  showOnHomepageSlider?: boolean;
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
  serviceId?: string;
  providerPlanId?: number;
  updatedAt?: string;
  webVideo?: string;
  mobileVideo?: string;
  mediaFiles?: MediaFiles;
  longDescription?: LocalizedInput;
  validityDays?: number;
  purchaseCostPaise?: number;
  slug?: string;
  status: PlanStatus;
  showOnHomepageSlider?: boolean;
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
  benefits: Array<{ title: LocalizedInput; icon?: string }>;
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
export const getSafarSurakshaPlans = async (
  mobile = false,
): Promise<SafarSurakshaPlan[]> => {
  const data = await apiRequest<PlanListResponse>(
    "/api/safar-suraksha/plans" + (mobile ? "?channel=mobile" : ""),
  );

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

type UploadAuth = {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
  folder: string;
};
async function planBody(
  path: string,
  method: "POST" | "PUT",
  input: CreateSafarSurakshaPlanInput | UpdateSafarSurakshaPlanInput,
  cardImage: File | null,
  heroImage: File | null,
) {
  const { mediaFiles, ...fields } = input;
  const assets: Record<string, { fileId: string; token: string }> = {};
  for (const [uploadSlot, file] of Object.entries({
    ...mediaFiles,
    cardImage,
    heroImage,
  })) {
    if (!file) continue;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5242880
    )
      throw new Error("Choose a JPG, PNG or WebP up to 5 MB.");
    const auth = await apiRequest<UploadAuth>(path, {
      method,
      body: { uploadSlot },
    });
    const upload = new FormData();
    for (const key of [
      "token",
      "expire",
      "signature",
      "publicKey",
      "folder",
    ] as const)
      upload.append(key, String(auth[key]));
    upload.append("fileName", uploadSlot + "." + file.type.split("/")[1]);
    upload.append("file", file);
    const result = await fetch(
      "https://upload.imagekit.io/api/v1/files/upload",
      { method: "POST", body: upload, credentials: "omit", redirect: "error" },
    );
    if (!result.ok) throw new Error("ImageKit upload failed. Please retry.");
    const image = await result.json();
    if (typeof image.fileId !== "string")
      throw new Error("ImageKit did not return an image ID.");
    assets[uploadSlot] = { fileId: image.fileId, token: auth.token };
  }
  return { data: JSON.stringify(fields), assets };
}
export const createSafarSurakshaPlan = async (
  input: CreateSafarSurakshaPlanInput,
  cardImage: File,
  heroImage: File | null,
): Promise<SafarSurakshaPlan> => {
  const data = await apiRequest<PlanResponse>(
    "/api/admin/safar-suraksha/plans",
    {
      method: "POST",
      body: await planBody(
        "/api/admin/safar-suraksha/plans",
        "POST",
        input,
        cardImage,
        heroImage,
      ),
    },
  );

  return data.plan;
};

// Same JSON format as createSafarSurakshaPlan, but both images are optional:
// send a file only to replace the saved image.
export const updateSafarSurakshaPlan = async (
  _id: string,
  input: UpdateSafarSurakshaPlanInput,
  cardImage: File | null,
  heroImage: File | null,
): Promise<SafarSurakshaPlan> => {
  const data = await apiRequest<PlanResponse>(
    `/api/admin/safar-suraksha/plans/${encodeURIComponent(_id)}`,
    {
      method: "PUT",
      body: await planBody(
        `/api/admin/safar-suraksha/plans/${encodeURIComponent(_id)}`,
        "PUT",
        input,
        cardImage,
        heroImage,
      ),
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
