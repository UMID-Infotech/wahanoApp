// apps/mobile/src/services/third-party/safar-suraksha/api/client.ts
import { apiRequest } from "../../../../api/apiClient";
import { DEFAULT_CONTENT_LOCALE } from "../../../../constants/homeConstants";
import { isSafeYoutubeUrl } from "../../../../utils/linkUtils";
import { pickLocalized } from "../../../../utils/localizedText";
import type {
  ApiSafarPlan,
  FeaturedPlan,
  SafarPlansResponse,
} from "../types";

const mapFeaturedPlan = (plan: ApiSafarPlan): FeaturedPlan => {
  const media = plan.media ?? {};
  const videoUrl = media.mobileVideo ?? "";

  return {
    id: String(plan._id ?? plan.id ?? plan.slug),
    slug: plan.slug ?? "",
    name: pickLocalized(plan.name, DEFAULT_CONTENT_LOCALE),
    bannerUri: media.mobileBanner || media.mobileCard || "",
    videoUrl: isSafeYoutubeUrl(videoUrl) ? videoUrl : "",
  };
};

// Active Safar plans that Admin ticked as "Featured plan".
// The server already lists featured plans first, and that order is kept.
export async function fetchFeaturedSafarPlans(): Promise<FeaturedPlan[]> {
  const data = await apiRequest<SafarPlansResponse>("/api/safar-suraksha/plans");

  if (!data || !Array.isArray(data.plans)) {
    throw new Error("Unexpected plans response.");
  }

  return data.plans
    .filter(
      (plan) =>
        plan.featured === true &&
        plan.status === "active" &&
        Boolean(plan._id ?? plan.id ?? plan.slug),
    )
    .map(mapFeaturedPlan);
}