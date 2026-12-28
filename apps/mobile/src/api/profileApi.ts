import { apiRequest } from "./apiClient";
import type { ImagePickerAsset } from "expo-image-picker";
import { File as LocalFile } from "expo-file-system";
import {
  sendToImageKit,
  type MediaProgress,
} from "../utils/profileMediaTransfer";
export type { MediaProgress } from "../utils/profileMediaTransfer";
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
  publicCode?: string | null;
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
  progress: (status: MediaProgress) => void = () => {},
) {
  const extension =
    (asset.fileName ?? asset.uri)
      .split(/[?#]/)[0]
      ?.split(".")
      .pop()
      ?.toLowerCase() ?? "";
  const candidate = asset.mimeType?.toLowerCase().split(";")[0];
  const mime =
    candidate === "image/jpg"
      ? "image/jpeg"
      : candidate && candidate !== "application/octet-stream"
        ? candidate
        : mimeByExtension[extension] || "";
  let size = asset.fileSize ?? asset.file?.size;
  if (!size && !asset.file) {
    try {
      size = new LocalFile(asset.uri).size ?? undefined;
    } catch {}
  }
  const video = slot === "video";
  const limit = video ? 30 * 1024 * 1024 : 5 * 1024 * 1024;
  const allowed = video
    ? ["video/mp4", "video/quicktime", "video/webm"]
    : ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(mime))
    throw new Error(
      video
        ? "Choose an MP4, MOV or WebM video."
        : "Choose a JPEG, PNG or WebP photo.",
    );
  if (!size || !Number.isSafeInteger(size) || size < 1)
    throw new Error(
      "Could not read the selected file size. Choose the file again.",
    );
  if (size > limit || (video && (asset.duration ?? 0) > 60000))
    throw new Error(
      video
        ? "Choose a video up to 30 MB and 60 seconds."
        : "Choose a photo up to 5 MB.",
    );
  progress({ phase: "authorizing" });
  const ticket = await apiRequest<{
    url: string;
    fields: Record<string, string>;
    ticket: string;
  }>(base + "/media/authorize", {
    method: "POST",
    body: { vehicle, slot, mime, size },
  });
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
  const fileId = await sendToImageKit(ticket.url, form, progress);
  progress({ phase: "verifying" });
  return apiRequest<DriverProfile>(base + "/media/complete", {
    method: "POST",
    body: { ticket: ticket.ticket, fileId },
    timeoutMs: 45000,
  });
}
