// wahano-insurance/src/routes/admin.education.$id.edit.tsx
//
// /admin/education/:id/edit — same form as "Add Education Video", pre-filled with the values
// of the video that was clicked in the table. `:id` is the video's MongoDB _id.
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { EducationVideoForm } from "@/components/admin/EducationVideoForm";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getAdminEducationVideoById,
  updateEducationVideo,
  type EducationVideo,
} from "@/services/educationService";

export const Route = createFileRoute("/admin/education/$id/edit")({
  component: EditEducationVideoPage,
});

function EditEducationVideoPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const [video, setVideo] = useState<EducationVideo | null>(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    setIsLoading(true);
    setLoadError("");

    getAdminEducationVideoById(id)
      .then((data) => {
        if (!cancelled) setVideo(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : "Failed to load the video.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 text-muted-foreground"
        >
          <Link to="/admin/education">
            <ArrowLeft />
            Back to videos
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Edit Education Video
          </h1>
          <p className="mt-1 text-muted-foreground">
            Update the video details. Changes appear on the Wahano Safar
            Suraksha page right after saving.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2].map((row) => (
            <Skeleton key={row} className="h-40 w-full bg-muted" />
          ))}
        </div>
      ) : loadError || !video ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{loadError || "Video not found."}</AlertDescription>
        </Alert>
      ) : (
        <EducationVideoForm
          key={video._id}
          mode="edit"
          initialVideo={video}
          onSubmit={async (payload, imageFile) => {
            await updateEducationVideo(video._id, payload, imageFile);
            await navigate({ to: "/admin/education" });
          }}
        />
      )}
    </div>
  );
}
