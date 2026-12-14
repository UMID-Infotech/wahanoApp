// src/components/driver/DriverDocumentsContent.tsx
//
// "View Doc" page body for drivers: the documents the admin uploaded (in /admin/drivers) for
// this driver's registrations (stored in ImageKit). One card per registration that has a document.
import { CircleAlert, FileText } from "lucide-react";
import { useEffect, useState } from "react";

import { DocumentViewer } from "@/components/documents/DocumentViewer";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  getMyDocuments,
  type MyDriverDocument,
} from "@/services/driverDocumentService";

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function DriverDocumentsContent() {
  const [documents, setDocuments] = useState<MyDriverDocument[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getMyDocuments()
      .then((result) => active && setDocuments(result))
      .catch(
        (err: unknown) =>
          active &&
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load your documents.",
          ),
      )
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">View Doc</h1>
        <p className="mt-1 text-muted-foreground">
          Documents shared with you by the Wahano team.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <Skeleton className="h-96 w-full bg-muted" />
      ) : documents.length === 0 ? (
        !error && (
          <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground">
            <FileText className="size-8" />
            <p className="text-sm">
              No document has been uploaded for you yet.
            </p>
          </div>
        )
      ) : (
        <div className="space-y-6">
          {documents.map((document) => (
            <Card key={document.applicationId}>
              <CardHeader>
                <CardTitle className="text-lg">{document.planName}</CardTitle>
                <CardDescription>
                  <span className="font-mono text-xs">
                    {document.applicationNumber}
                  </span>{" "}
                  · {document.fileName} ({formatFileSize(document.size)}) ·
                  Uploaded {formatDate(document.uploadedAt)}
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
          ))}
        </div>
      )}
    </div>
  );
}
