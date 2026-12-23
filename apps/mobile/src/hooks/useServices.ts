import { fetchMobileServices } from "../api/servicesApi";
import type { Service } from "../types/Service";
import { useRemoteData } from "./useRemoteData";

// Service visibility and icon URLs always come from the mobile catalogue.
// Sample hero banners and detail pages have their own fixture settings.
export function useServices() {
  const { data, ...rest } = useRemoteData<Service>(fetchMobileServices);
  return { services: data, ...rest };
}
