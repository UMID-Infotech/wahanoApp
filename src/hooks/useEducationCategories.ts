// wahano-insurance/src/hooks/useEducationCategories.ts
//
// Loads the education categories (with the names the admin edited). While loading, or if the
// request fails, the names from education.json are used, so the UI never shows an empty list.
//
// If the request fails, the reason is written to the browser console, so a missing / outdated
// API route shows up there instead of silently showing the old names.
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import educationData from "@/insurance/data/home/education.json";
import {
  getEducationCategories,
  type EducationCategory,
} from "@/services/educationCategoryService";

export const EDUCATION_CATEGORIES_QUERY_KEY = ["education-categories"] as const;

// education.json also has the "all" tab, which is not a real category
const FALLBACK_CATEGORIES: EducationCategory[] = educationData.categories.filter(
  (category) => category.id !== "all",
);

export function useEducationCategories() {
  const { data, isPending, error } = useQuery({
    queryKey: EDUCATION_CATEGORIES_QUERY_KEY,
    queryFn: getEducationCategories,
    staleTime: 0,
    retry: 1,
    // Always ask the server when a page using the categories opens or the tab is focused again,
    // so names edited in the admin panel show up without a hard refresh
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    if (error) {
      console.error(
        "[education categories] Could not load GET /api/education/categories — showing the default names instead:",
        error,
      );
    }
  }, [error]);

  return {
    categories: data ?? FALLBACK_CATEGORIES,
    isLoading: isPending,
  };
}