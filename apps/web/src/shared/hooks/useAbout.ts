import { apiRequest } from "@/shared/api/api";
import { type WebsiteSections, websiteSectionsKey } from "@/shared/api/website";
//
// Loads the About section content the admin saved in /admin/about.
//   - `isLoading`  : true until the first answer (or failure) arrives.
//   - `about`      : the saved content; null if nothing was saved or the request fails.
//
// If the request fails, the reason is written to the browser console.
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { getAbout } from "@/shared/api/aboutService";

export const ABOUT_QUERY_KEY = ["about"] as const;

export function useAbout() {
  const { data, isPending, error } = useQuery({
    queryKey: ABOUT_QUERY_KEY,
    queryFn: getAbout,
    staleTime: 0,
    retry: 1,
    // Always ask the server when the page opens or the tab is focused again, so content edited
    // in the admin panel shows up without a hard refresh
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (error) {
      console.error("[about] Could not load GET /api/about:", error);
    }
  }, [error]);

  return {
    about: data ?? null,
    isLoading: isPending,
  };
}

export function useWebsiteSections() {
  return useQuery({
    queryKey: websiteSectionsKey,
    queryFn: async () =>
      (
        await apiRequest<{ sections: WebsiteSections | null }>(
          "/api/website/sections",
        )
      ).sections,
  }).data;
}
