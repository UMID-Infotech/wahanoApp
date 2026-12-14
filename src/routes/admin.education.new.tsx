// wahano-insurance/src/routes/admin.education.new.tsx
//
// /admin/education/new — form to add a new education video. The form itself lives in
// src/components/admin/EducationVideoForm.tsx (shared with the edit page).
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

import { EducationVideoForm } from "@/components/admin/EducationVideoForm";
import { Button } from "@/components/ui/button";
import { createEducationVideo } from "@/services/educationService";

export const Route = createFileRoute("/admin/education/new")({
  component: AddEducationVideoPage,
});

function AddEducationVideoPage() {
  const navigate = useNavigate();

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
            Add Education Video
          </h1>
          <p className="mt-1 text-muted-foreground">
            The new video appears in the Learn / Education section of the Wahano
            Safar Suraksha page.
          </p>
        </div>
      </div>

      <EducationVideoForm
        mode="create"
        onSubmit={async (payload, imageFile) => {
          if (!imageFile) throw new Error("Please choose a featured image.");

          await createEducationVideo(payload, imageFile);
          await navigate({ to: "/admin/education" });
        }}
      />
    </div>
  );
}
