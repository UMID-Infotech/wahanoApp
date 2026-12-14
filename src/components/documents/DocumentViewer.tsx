// wahano-insurance/src/components/documents/DocumentViewer.tsx
//
// Shows a document (PDF or image). Two ways to use it:
//   <DocumentViewer file={file} />                                   -> a File the user just picked
//                                                                       (local preview before upload)
//   <DocumentViewer url={doc.url} mimeType={doc.mimeType} ... />     -> a document stored in ImageKit
import { Download, ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

interface DocumentViewerProps {
  file?: File | null;
  url?: string; // ImageKit url
  mimeType?: string;
  fileName?: string;
  className?: string;
}

export function DocumentViewer({
  file,
  url,
  mimeType,
  fileName,
  className = "h-[70vh]",
}: DocumentViewerProps) {
  const [localUrl, setLocalUrl] = useState("");

  // Local preview of a freshly chosen file (revoked when replaced / on leave)
  useEffect(() => {
    if (!file) {
      setLocalUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setLocalUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  const source = file ? localUrl : (url ?? "");
  const type = file ? file.type : (mimeType ?? "");
  const name = fileName || file?.name || "document";

  if (!source) return null;

  return (
    <div className="space-y-3">
      <div
        className={`w-full overflow-hidden rounded-lg border bg-muted ${className}`}
      >
        {type.startsWith("image/") ? (
          <img src={source} alt={name} className="size-full object-contain" />
        ) : (
          <iframe src={source} title={name} className="size-full" />
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <a href={source} target="_blank" rel="noreferrer">
            <ExternalLink />
            Open in new tab
          </a>
        </Button>

        {!file && (
          <Button asChild variant="outline" size="sm">
            <a href={source} target="_blank" rel="noreferrer" download={name}>
              <Download />
              Download
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}
