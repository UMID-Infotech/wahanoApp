// wahano-insurance/src/services/driverDocumentService.ts
//
// Documents the admin uploads for a driver registration, and the driver's own view of them.
// The files are stored in ImageKit; the API returns each document's ImageKit url.
import { apiRequest } from "./api";

// Keep in sync with server/models/DriverDocument.ts
export const DOCUMENT_MAX_SIZE = 5 * 1024 * 1024; // 5 MB
export const DOCUMENT_ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

// Shown in the admin drivers table (no url needed there)
export interface DriverDocumentInfo {
  fileName: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface DriverDocument extends DriverDocumentInfo {
  applicationId: string;
  url: string; // ImageKit url
}

export interface MyDriverDocument extends DriverDocument {
  applicationNumber: string;
  planName: string;
}

// Admin: upload a document for a registration (or replace the existing one) -> stored in ImageKit
export const uploadDriverDocument = async (
  applicationId: string,
  file: File,
): Promise<void> => {
  const formData = new FormData();
  formData.append("document", file);

  await apiRequest(
    `/api/admin/driver-registrations/${applicationId}/document`,
    {
      method: "POST",
      body: formData,
    },
  );
};

// Admin: the document of a registration (with its ImageKit url)
export const getAdminDocument = async (
  applicationId: string,
): Promise<DriverDocument> => {
  const data = await apiRequest<{ success: boolean; document: DriverDocument }>(
    `/api/admin/driver-registrations/${applicationId}/document`,
  );

  return data.document;
};

// Driver: own documents (with ImageKit urls)
export const getMyDocuments = async (): Promise<MyDriverDocument[]> => {
  const data = await apiRequest<{
    success: boolean;
    documents: MyDriverDocument[];
  }>("/api/driver/documents");

  return data.documents;
};

export const formatFileSize = (bytes: number): string =>
  bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.ceil(bytes / 1024)} KB`;
