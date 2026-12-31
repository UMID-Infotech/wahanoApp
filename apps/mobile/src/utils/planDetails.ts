import type { ServiceFeature, IconName } from "../types/ServiceDetails";
import type { LocalizedText } from "./localizedText";

export interface Plan {
  _id?: string;
  slug: string;
  name: LocalizedText;
  tagline?: LocalizedText;
  summary?: LocalizedText;
  longDescription?: LocalizedText;
  validityDays?: number;
  media?: {
    mobileBanner?: string;
    mobileCard?: string;
    mobileThumbnail?: string;
    mobileVideo?: string;
  };
  image?: { hero?: string; card?: string };
  price?: {
    totalAmount: number;
    gstPercent: number;
    isPlaceholder?: boolean;
    period?: string;
  };
  highlights?: { text: LocalizedText; icon?: string; showOnBanner?: boolean }[];
  benefits?: { id: string; title: LocalizedText; icon?: string }[];
}
export interface ServicePage {
  combo?: { safar: boolean; includes: string[] };
  code?: string;
  reviewPlans?: {
    id: string;
    name: string;
    validityDays: number;
    totalAmount: number;
    gstPercent: number;
  }[];
  slug: string;
  name: string;
  description?: string;
  image?: string;
  comingSoon: boolean;
  purchaseEnabled: boolean;
  plans: Plan[];
}

const icons: Record<string, IconName> = {
  shield: "shield-checkmark",
  medical: "medical",
  disability: "accessibility",
  family: "people",
};
export function planCards(
  plan: Plan | undefined,
  localize: (text?: LocalizedText) => string,
) {
  const banner: ServiceFeature[] = [],
    features: ServiceFeature[] = [],
    benefits: ServiceFeature[] = [];
  function card(id: string, title: string, icon?: string): ServiceFeature {
    return {
      id,
      title,
      description: "",
      iconUri: icon?.startsWith("https://") ? icon : undefined,
      iconName: icon ? icons[icon] : undefined,
    };
  }
  plan?.highlights?.forEach((item, index) => {
    const title = localize(item.text);
    if (title)
      (item.showOnBanner ? banner : features).push(
        card(String(index), title, item.icon),
      );
  });
  plan?.benefits?.forEach((item) => {
    const title = localize(item.title);
    if (title) benefits.push(card(item.id, title, item.icon));
  });
  return { banner, features, benefits };
}
