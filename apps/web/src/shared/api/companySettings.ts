import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "./api";
import type {
  PublicCompany,
  CompanyRecord,
} from "../../../../../packages/company/settings";
export type { PublicCompany, CompanyRecord };
export const companyKey = ["company-settings"] as const;
export function useCompany() {
  return useQuery({
    queryKey: companyKey,
    queryFn: async () =>
      (
        await apiRequest<{ company: PublicCompany | null }>(
          "/api/company-settings",
        )
      ).company,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: 30000,
  }).data;
}
