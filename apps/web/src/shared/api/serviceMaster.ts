import { apiRequest } from "./api";
export interface Service {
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
export function deleteService(id: string) {
  return apiRequest<{ success: true }>(
    "/api/admin/services/" + encodeURIComponent(id),
    { method: "DELETE" },
  );
}
