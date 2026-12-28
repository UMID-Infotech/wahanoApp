import { apiRequest } from "./apiClient";
import type { ImagePickerAsset } from "expo-image-picker";
export interface DriverVehicle {
  id: string;
  registration: string;
  category: string;
  make: string;
  model: string;
  colour: string;
  seats: number | null;
  showRegistration: boolean;
  identityLocked: boolean;
  photos: (string | null)[];
  video: string | null;
}
export interface DriverProfile {
  name: string;
  email: string;
  phone: string;
  birthDate: string;
  experienceYears: number | null;
  state: string;
  city: string;
  about: string;
  photo: string | null;
  nameLocked: boolean;
  mediaEnabled: boolean;
  vehicles: DriverVehicle[];
}
const base = "/api/driver/profile";
export const loadProfile = () => apiRequest<DriverProfile>(base);
export const savePersonal = (body: unknown) =>
  apiRequest<DriverProfile>(base, { method: "POST", body });
export const saveVehicle = (body: unknown) =>
  apiRequest<DriverProfile>(base + "/vehicle", { method: "POST", body });
export const removeMedia = (vehicle: string | null, slot: string) =>
  apiRequest<DriverProfile>(base + "/media/remove", {
    method: "POST",
    body: { vehicle, slot },
  });
const mimeByExtension: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
};
export async function uploadProfileMedia(
  vehicle: string | null,
  slot: string,
  asset: ImagePickerAsset,
) {
  const mime =
    asset.mimeType ||
    mimeByExtension[
      (asset.fileName ?? asset.uri).split(".").pop()?.toLowerCase() ?? ""
    ] ||
    "";
  const size = asset.fileSize ?? asset.file?.size;
  const video = slot === "video",
    limit = video ? 30 * 1024 * 1024 : 5 * 1024 * 1024;
  if (!size || size > limit || (video && (asset.duration ?? 0) > 60000))
    throw new Error(
      video
        ? "Choose a video up to 30 MB and 60 seconds."
        : "Choose a JPEG, PNG or WebP image up to 5 MB.",
    );
  const ticket = await apiRequest<{
    url: string;
    fields: Record<string, string>;
    ticket: string;
  }>(base + "/media/authorize", {
    method: "POST",
    body: { vehicle, slot, mime, size },
  });
  // Files go directly to ImageKit, never through the Wahano API.
  if (ticket.url !== "https://upload.imagekit.io/api/v2/files/upload")
    throw new Error("Unexpected upload destination.");
  const form = new FormData();
  for (const [key, value] of Object.entries(ticket.fields))
    form.append(key, value);
  if (asset.file) form.append("file", asset.file);
  else
    form.append("file", {
      uri: asset.uri,
      name: ticket.fields.fileName,
      type: mime,
    } as unknown as Blob);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);
  let fileId: string;
  try {
    const response = await fetch(ticket.url, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
    const result = await response.json();
    if (!response.ok || typeof result.fileId !== "string")
      throw new Error(
        "ImageKit upload failed. Check file limits or try again.",
      );
    fileId = result.fileId;
  } finally {
    clearTimeout(timer);
  }
  return apiRequest<DriverProfile>(base + "/media/complete", {
    method: "POST",
    body: { ticket: ticket.ticket, fileId },
    timeoutMs: 30000,
  });
}
