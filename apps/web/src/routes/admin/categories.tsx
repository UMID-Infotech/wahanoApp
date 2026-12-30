//
// /admin/categories — edit the names of the education video categories.
// The names are shown in the category dropdown of /admin/education/new (and the edit page),
// and as the tabs of the Learn / Education section on /wahano-safar-suraksha.
// The categories themselves are fixed (they cannot be added or removed here).
import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, CircleAlert } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { EDUCATION_CATEGORIES_QUERY_KEY } from "@/shared/hooks/useEducationCategories";
import {
  getAdminEducationCategories,
  updateEducationCategories,
  type CategoryLabel,
  type EducationCategory,
} from "@/shared/api/educationCategoryService";

export const Route = createFileRoute("/admin/categories")({
  component: AdminCategoriesPage,
});

// Keep in sync with CATEGORY_NAME_MAX in server/modules/education/educationCategoryController.ts
const NAME_MAX = 40;

const LANGUAGES: Array<{ code: keyof CategoryLabel; label: string }> = [
  { code: "hinglish", label: "Hinglish" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "en", label: "English" },
];

const LANGUAGE_NAMES: Record<keyof CategoryLabel, string> = {
  hinglish: "Hinglish",
  hi: "Hindi",
  en: "English",
};

function AdminCategoriesPage() {
  const queryClient = useQueryClient();

  const [categories, setCategories] = useState<EducationCategory[]>([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const loaded = await getAdminEducationCategories();

        if (!cancelled)
          setCategories(
            loaded.length
              ? loaded
              : ["protection", "benefits", "claim-process", "real-stories"].map(
                  (id) => ({ id, label: { en: "", hi: "", hinglish: "" } }),
                ),
          );
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load categories.",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  const updateName = (
    id: string,
    language: keyof CategoryLabel,
    text: string,
  ) => {
    setSuccess("");
    setCategories((current) =>
      current.map((category) =>
        category.id === id
          ? { ...category, label: { ...category.label, [language]: text } }
          : category,
      ),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;

    for (const category of categories) {
      for (const { code } of LANGUAGES) {
        const text = category.label[code].trim();

        if (!text) {
          setError(
            `Category “${category.id}”: ${LANGUAGE_NAMES[code]} name is required.`,
          );
          return;
        }

        if (text.length > NAME_MAX) {
          setError(
            `Category “${category.id}”: ${LANGUAGE_NAMES[code]} name must be ${NAME_MAX} characters or less.`,
          );
          return;
        }
      }
    }

    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const saved = await updateEducationCategories(
        categories.map((category) => ({
          id: category.id,
          label: {
            hinglish: category.label.hinglish.trim(),
            hi: category.label.hi.trim(),
            en: category.label.en.trim(),
          },
        })),
      );

      setCategories(saved);
      // The video form and the /wahano-safar-suraksha page pick up the new names straight away
      queryClient.setQueryData(EDUCATION_CATEGORIES_QUERY_KEY, saved);
      setSuccess("Category names saved.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save categories.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Category</h1>
        <p className="mt-1 text-muted-foreground">
          Edit the names of the education video categories. They appear in the
          category dropdown when adding a video, and as the filter tabs in the
          Learn / Education section of the Wahano Safar Suraksha page.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          Note: the Wahano Safar Suraksha page shows each name in the language
          the visitor has selected, and the default language is{" "}
          <span className="font-medium">Hinglish</span>. Edit all three names if
          you want the change to be visible in every language. The admin screens
          always show the English name.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <CheckCircle2 />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-40 w-full bg-muted" />
          ))}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {categories.map((category) => (
            <Card key={category.id}>
              <CardHeader>
                <CardTitle>{category.label.en || category.id}</CardTitle>
                <CardDescription>
                  Category ID: <span className="font-mono">{category.id}</span>{" "}
                  (cannot be changed)
                </CardDescription>
              </CardHeader>

              <CardContent className="grid gap-4 sm:grid-cols-3">
                {LANGUAGES.map(({ code, label }) => {
                  const inputId = `category-${category.id}-${code}`;

                  return (
                    <div key={code} className="space-y-1.5">
                      <Label
                        htmlFor={inputId}
                        className="text-xs text-muted-foreground"
                      >
                        {label}
                      </Label>
                      <Input
                        id={inputId}
                        value={category.label[code]}
                        onChange={(event) =>
                          updateName(category.id, code, event.target.value)
                        }
                        maxLength={NAME_MAX}
                        disabled={isSaving}
                        required
                      />
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isSaving || categories.length === 0}
            >
              {isSaving ? "Saving..." : "Save category names"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
