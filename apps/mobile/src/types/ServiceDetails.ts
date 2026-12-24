// apps/mobile/src/types/ServiceDetails.ts
import type { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";
import type { ImageSourcePropType } from "react-native";

export type IconName = ComponentProps<typeof Ionicons>["name"];

// Everything the service page shows. Both the sample content and the
// backend data are turned into this shape, so the screen never changes.
export interface ServiceFeature {
  id: string;
  title: string;
  description: string;
  // Built-in icon (sample content) or an icon image link (backend).
  iconName?: IconName;
  iconUri?: string;
}

export interface ServiceFaq {
  id: string;
  question: string;
  answer: string;
}

export interface ServicePrice {
  prefix: string; // "Only at"
  amountText: string; // "₹1999"
  periodText: string; // "/year"
}

export interface ServiceDetails {
  slug: string;
  name: string;
  // Top banner. Backend link, or a banner bundled with the app (sample only).
  bannerUri: string;
  bannerSource?: ImageSourcePropType;
  // Check-list under the banner
  highlights: string[];
  price: ServicePrice | null;
  featuresTitle: string;
  features: ServiceFeature[];
  faqsTitle: string;
  faqs: ServiceFaq[];
}