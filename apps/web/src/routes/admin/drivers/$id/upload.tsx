import { ImageHint } from "@/shared/components/ImageGuidance";
//
// /admin/drivers/:id/upload — choose a document for one driver registration, preview it and
// submit. When a document already exists this page is the "re-upload" page: submitting replaces
// the old one.
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert, FileUp } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

import { DocumentViewer } from "@/shared/components/documents/DocumentViewer";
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
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  DOCUMENT_ALLOWED_TYPES,
  DOCUMENT_MAX_SIZE,
  formatFileSize,
  uploadDriverDocument,
} from "@/shared/api/driverDocumentService";
import {
  getDriverRegistrations,
  type DriverRegistration,
} from "@/shared/api/driverRegistrationService";

export const Route = createFileRoute("/admin/drivers/$id/upload")({
  component: UploadDriverDocumentPage,
});

function UploadDriverDocumentPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const [driver, setDriver] = useState<DriverRegistration | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;

    getDriverRegistrations()
      .then(
        (data) =>
          active &&
          setDriver(data.registrations.find((item) => item._id === id) ?? null),
      )
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error ? err.message : "Failed to load the driver.",
          ),
      )
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, [id]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0] ?? null;

    if (!chosen) {
      setFile(null);
      return;
    }

    if (!DOCUMENT_ALLOWED_TYPES.includes(chosen.type)) {
      setError("Document must be a PDF, JPG, PNG or WebP file.");
      event.target.value = "";
      setFile(null);
      return;
    }

    if (chosen.size > DOCUMENT_MAX_SIZE) {
      setError("Document must be 5 MB or smaller.");
      event.target.value = "";
      setFile(null);
      return;
    }

    setError("");
    setFile(chosen);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!file) {
      setError("Please choose a document first.");
      return;
    }

    setError("");
    setIsSaving(true);

    try {
      await uploadDriverDocument(id, file);
      await navigate({ to: "/admin/drivers" });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload the document.",
      );
      setIsSaving(false);
    }
  };

  const isReupload = Boolean(driver?.document);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="-ml-3 text-muted-foreground"
        >
          <Link to="/admin/drivers">
            <ArrowLeft />
            Back to drivers
          </Link>
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isReupload ? "Re-upload Document" : "Upload Document"}
          </h1>

          {isLoading ? (
            <Skeleton className="mt-2 h-5 w-64 bg-muted" />
          ) : driver ? (
            <p className="mt-1 text-muted-foreground">
              For{" "}
              <span className="font-medium text-foreground">{driver.name}</span>{" "}
              ·{" "}
              <span className="font-mono text-xs">
                {driver.applicationNumber}
              </span>
            </p>
          ) : null}
        </div>
      </div>

      {!isLoading && !driver ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>
            {error || "Driver registration not found."}
          </AlertDescription>
        </Alert>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <CircleAlert />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {isReupload && driver?.document && (
            <Alert>
              <AlertDescription>
                Current document:{" "}
                <span className="font-medium">{driver.document.fileName}</span>{" "}
                ({formatFileSize(driver.document.size)}). Submitting a new file
                replaces it.
              </AlertDescription>
            </Alert>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Document</CardTitle>
              <CardDescription>
                PDF, JPG, PNG or WebP, up to 5 MB. The driver will see it in
                their dashboard under &ldquo;View Doc&rdquo;.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <Input
                type="file"
                accept={DOCUMENT_ALLOWED_TYPES.join(",")}
                onChange={handleFileChange}
                disabled={isSaving || isLoading}
                aria-label="Document"
                className="max-w-sm cursor-pointer"
              />
              <ImageHint kind="document" />

              {file ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Preview — {file.name} ({formatFileSize(file.size)})
                  </p>
                  <DocumentViewer file={file} />
                </div>
              ) : (
                <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground">
                  <FileUp className="size-8" />
                  <span className="text-xs">No document selected</span>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-3">
            <Button asChild type="button" variant="outline" disabled={isSaving}>
              <Link to="/admin/drivers">Cancel</Link>
            </Button>

            <Button type="submit" disabled={isSaving || isLoading || !file}>
              {isSaving ? "Uploading..." : "Submit"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
