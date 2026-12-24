// apps/mobile/src/services/third-party/safar-suraksha/types/index.ts
import type { ImageSourcePropType } from "react-native";

import type { LocalizedText } from "../../../../utils/localizedText";

// One plan of GET /api/safar-suraksha/plans, only the fields the app reads.
export interface ApiSafarPlan {
  _id?: string;
  id?: string;
  slug?: string;
  status?: string;
  // Admin "Featured plan" checkbox (Plans & Services)
  featured?: boolean;
  name?: LocalizedText;
  media?: {
    mobileBanner?: string;
    mobileCard?: string;
    mobileThumbnail?: string;
    mobileVideo?: string;
  };
}

export interface SafarPlansResponse {
  success: boolean;
  plans: ApiSafarPlan[];
}

// A featured plan as shown in the Home hero slider.
export interface FeaturedPlan {
  id: string;
  slug: string;
  name: string;
  // Admin "Mobile banner" (falls back to "Mobile featured image")
  bannerUri: string;
  // Admin YouTube link for mobile. Empty when missing or not a safe link.
  videoUrl: string;
  // Fixture only: a banner bundled with the app. The API never sends it.
  bannerSource?: ImageSourcePropType;
}