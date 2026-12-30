import { apiRequest } from "./api";
export interface IntegrationOption {
  code: string | null;
  kind: string;
  workflow: string;
  label: string;
}
export async function getAdminCatalog() {
  return apiRequest<{
    services: Service[];
    integrationOptions: IntegrationOption[];
  }>("/api/admin/services");
}
export interface Service {
  integration?: string | null;
  _id: string;
  updatedAt?: string;
  serviceType?: "third_party" | "wahano" | "combo";
  comboItems?: { serviceId: string; planId?: string }[];
  externalServiceId?: string;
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
  const { _id, purchaseEnabled: _sales, ...body } = item;
  const result = await apiRequest<{ service: Service }>(
    "/api/admin/services" + (_id ? "/" + _id : ""),
    {
      method: _id ? "PUT" : "POST",
      body,
    },
  );
  const saved = result?.service;
  if (
    !saved?._id ||
    (_id && saved._id !== _id) ||
    saved.code !== item.code ||
    saved.slug !== item.slug ||
    (["pricePaise", "costPaise", "gstPercent", "validityDays"] as const).some(
      (key) => item[key] !== undefined && saved[key] !== item[key],
    )
  )
    throw new Error(
      "Service save response could not be verified. Reopen the service before retrying.",
    );
  return saved;
}
