//
// /admin/about — edit the About section shown on the Safar Suraksha website (/wahano-safar-suraksha).
// There is only one About section: the first save creates it, later saves edit it.
// The form itself lives in apps/web/src/features/admin/components/AboutForm.tsx.
import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { AboutForm } from "@/features/admin/components/AboutForm";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { ABOUT_QUERY_KEY } from "@/shared/hooks/useAbout";
import {
  getAdminAbout,
  saveAbout,
  type About,
  type AboutInput,
} from "@/shared/api/aboutService";

export const Route = createFileRoute("/admin/about")({
  component: AdminAboutPage,
});

function AdminAboutPage() {
  const queryClient = useQueryClient();

  const [about, setAbout] = useState<About | null>(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getAdminAbout()
      .then((data) => {
        if (!cancelled) setAbout(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : "Failed to load the About section.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (payload: AboutInput): Promise<About> => {
    const saved = await saveAbout(payload);

    // The /wahano-safar-suraksha page picks up the new content straight away
    queryClient.setQueryData(ABOUT_QUERY_KEY, saved);

    return saved;
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">About Us</h1>
        <p className="mt-1 text-muted-foreground">
          Edit the “About” section of the Wahano Safar Suraksha website, in
          English, Hindi and Hinglish. Changes appear on the website right after
          saving.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-40 w-full bg-muted" />
          ))}
        </div>
      ) : loadError ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : (
        <AboutForm initialAbout={about} onSubmit={handleSubmit} />
      )}
    </div>
  );
}
