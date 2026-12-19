import { apiRequest } from "./api";
export type ServiceType = "wahano" | "third_party";
export interface Integration {
  key: string;
  kind: ServiceType;
  code?: string;
  name: string;
}
export interface Service {
  integration?: string;
  serviceType?: ServiceType;
  action?: { key: string; label: string; path: string } | null;
  _id: string;
  builtIn?: boolean;
  badgeRequests?: boolean;
  name: string;
  code: string;
  slug: string;
  pricePaise?: number;
  costPaise?: number;
  gstPercent?: number;
  validityDays?: number;
  isActive: boolean;
  webVisible: boolean;
  mobileVisible: boolean;
  purchaseEnabled: boolean;
  comingSoon: boolean;
  displayOrder: number;
  description: string;
  icon: string;
  image: string;
}
export function getServiceSettings() {
  return apiRequest<{ services: Service[]; integrations: Integration[] }>(
    "/api/admin/services",
  );
}
export async function getServices(admin = false) {
  return (
    await apiRequest<{ services: Service[] }>(
      admin ? "/api/admin/services" : "/api/services",
    )
  ).services;
}
export async function saveService(item: Service) {
  const { _id, builtIn: _builtIn, ...body } = item;
  return (
    await apiRequest<{ service: Service }>(
      "/api/admin/services" + (_id ? "/" + _id : ""),
      { method: _id ? "PUT" : "POST", body },
    )
  ).service;
}
