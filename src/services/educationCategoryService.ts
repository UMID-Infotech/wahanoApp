// wahano-insurance/src/services/educationCategoryService.ts
//
// Education video categories. The ids are fixed (each video stores one); the admin can only
// edit the names, in the three site languages.
import { apiRequest } from "./api";

export interface CategoryLabel {
  hinglish: string;
  hi: string;
  en: string;
}

export interface EducationCategory {
  id: string;
  label: CategoryLabel;
}

interface CategoriesResponse {
  success: boolean;
  message?: string;
  categories: EducationCategory[];
}

// Public — the tabs on the /insurance Education section and the category dropdown in the admin form
export const getEducationCategories = async (): Promise<
  EducationCategory[]
> => {
  const data = await apiRequest<CategoriesResponse>(
    "/api/education/categories",
  );

  return data.categories;
};

// Admin — the Category page
export const getAdminEducationCategories = async (): Promise<
  EducationCategory[]
> => {
  const data = await apiRequest<CategoriesResponse>(
    "/api/admin/education-categories",
  );

  return data.categories;
};

// Admin — saves the edited names
export const updateEducationCategories = async (
  categories: EducationCategory[],
): Promise<EducationCategory[]> => {
  const data = await apiRequest<CategoriesResponse>(
    "/api/admin/education-categories",
    {
      method: "PUT",
      body: { categories },
    },
  );

  return data.categories;
};
