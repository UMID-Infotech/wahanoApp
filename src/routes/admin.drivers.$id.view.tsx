// wahano-insurance/src/routes/admin.drivers.$id.view.tsx
//
// /admin/drivers/:id/view — shows the document (stored in ImageKit) uploaded for one driver
// registration.
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { DocumentViewer } from "@/components/documents/DocumentViewer";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatFileSize,
  getAdminDocument,
  type DriverDocument,
} from "@/services/driverDocumentService";

export const Route = createFileRoute("/admin/drivers/$id/view")({
  component: ViewDriverDocumentPage,
});

function ViewDriverDocumentPage() {
  const { id } = Route.useParams();

  const [document, setDocument] = useState<DriverDocument | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getAdminDocument(id)
      .then((result) => active && setDocument(result))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error ? err.message : "Failed to load the document.",
          ),
      )
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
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

        <h1 className="text-3xl font-bold tracking-tight">Driver Document</h1>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <Skeleton className="h-[70vh] w-full bg-muted" />
      ) : (
        document && (
          <Card>
            <CardHeader>
              <CardTitle>Uploaded document</CardTitle>
              <CardDescription>
                {document.fileName} ({formatFileSize(document.size)})
              </CardDescription>
            </CardHeader>

            <CardContent>
              <DocumentViewer
                url={document.url}
                mimeType={document.mimeType}
                fileName={document.fileName}
              />
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
}
