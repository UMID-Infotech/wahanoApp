import { useCallback } from "react";
import { apiRequest } from "../api/apiClient";
import type { ServicePage } from "../utils/planDetails";
import { useRemoteData } from "./useRemoteData";

export function useServiceDetails(slug: string) {
  const load = useCallback(async () => {
    if (!slug) return [];
    const response = await apiRequest<{ services: ServicePage[] }>(
      `/api/services?channel=mobile&include=plans&slug=${encodeURIComponent(slug)}`,
    );
    return response.services.filter(
      (item) => item.slug === slug && Array.isArray(item.plans),
    );
  }, [slug]);
  return useRemoteData(load);
}
