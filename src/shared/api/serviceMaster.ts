import { apiRequest } from "./api";
export interface Service {
  _id: string;
  name: string;
  code: string;
  slug: string;
  isActive: boolean;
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
  const { _id, ...body } = item;
  return (
    await apiRequest<{ service: Service }>(
      "/api/admin/services" + (_id ? "/" + _id : ""),
      { method: _id ? "PUT" : "POST", body },
    )
  ).service;
}
