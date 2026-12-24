// apps/mobile/src/constants/footerConstants.ts
import type { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

export type FooterTabKey = "home" | "rides" | "purchases" | "services";

type IconName = ComponentProps<typeof Ionicons>["name"];

export interface FooterTab {
  key: FooterTabKey;
  label: string;
  icon: IconName;
  activeIcon: IconName;
}

// Order here = order shown in the footer (left to right).
export const FOOTER_TABS: readonly FooterTab[] = [
  { key: "home", label: "Home", icon: "home-outline", activeIcon: "home" },
  { key: "rides", label: "Rides", icon: "car-outline", activeIcon: "car" },
  {
    key: "purchases",
    label: "My Purchase",
    icon: "receipt-outline",
    activeIcon: "receipt",
  },
  {
    key: "services",
    label: "Services",
    icon: "grid-outline",
    activeIcon: "grid",
  },
];

export const DEFAULT_FOOTER_TAB: FooterTabKey = "home";

// Footer floats above the screen. Screens add this much space at the bottom
// of their content so nothing is hidden behind it.
export const FOOTER_HEIGHT = 68;
export const FOOTER_BOTTOM_MARGIN = 12;