// wahano-insurance/src/hooks/useAbout.ts
//
// Loads the About section content the admin saved in /admin/about.
//   - `isLoading`  : true until the first answer (or failure) arrives.
//   - `about`      : the saved content; if nothing was saved yet, or the request fails, the
//                    default content of about.json is used, so the section is never empty.
//
// If the request fails, the reason is written to the browser console.
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import aboutData from "@/insurance/data/home/about.json";
import { getAbout, type AboutInput } from "@/services/aboutService";

export const ABOUT_QUERY_KEY = ["about"] as const;

// about.json has the same shape as the database content
const FALLBACK_ABOUT: AboutInput = aboutData;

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
      console.error(
        "[about] Could not load GET /api/about — showing the default content instead:",
        error,
      );
    }
  }, [error]);

  return {
    about: data ?? FALLBACK_ABOUT,
    isLoading: isPending,
  };
}
