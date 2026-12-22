// apps/mobile/src/api/servicesApi.ts
import type { ApiService, Service, ServicesResponse } from "../types/Service";
import { apiRequest } from "./apiClient";

const mapService = (item: ApiService): Service => ({
  id: item._id,
  code: item.code ?? "",
  slug: item.slug ?? "",
  name: item.name ?? "",
  description: item.description ?? "",
  icon: item.icon ?? "",
  image: item.image ?? "",
  displayOrder: item.displayOrder ?? 0,
});

// Services Admin has made visible on mobile, already in display order.
// The server order is kept as it is. The list is an allowlist.
export async function fetchMobileServices(): Promise<Service[]> {
  const data = await apiRequest<ServicesResponse>(
    "/api/services?channel=mobile",
  );

  if (!data || !Array.isArray(data.services)) {
    throw new Error("Unexpected services response.");
  }

  return data.services
    .filter((item) => Boolean(item._id) && Boolean(item.name))
    .map(mapService);
}