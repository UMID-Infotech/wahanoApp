// apps/mobile/src/types/Service.ts
import type { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

// One item of GET /api/services?channel=mobile, exactly as the server sends it.
export interface ApiService {
  _id: string;
  code?: string;
  slug?: string;
  name?: string;
  description?: string;
  icon?: string;
  image?: string;
  displayOrder?: number;
}

export interface ServicesResponse {
  success: boolean;
  services: ApiService[];
}

// Service as used inside the app.
export interface Service {
  id: string;
  code: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  image: string;
  displayOrder: number;
  // Fixture-only look. The API does not send these three fields.
  iconName?: ComponentProps<typeof Ionicons>["name"];
  iconBackground?: string;
  tint?: string;
}