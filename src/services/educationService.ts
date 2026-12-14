// wahano-insurance/src/services/educationService.ts
import { apiRequest } from "./api";

// Same shape as { hinglish, hi, en } in education.json
export interface LocalizedInput {
  hinglish: string;
  hi: string;
  en: string;
}

// Same keys as a video in src/insurance/data/home/education.json, plus what MongoDB adds.
export interface EducationVideo {
  _id: string;
  id: string;
  category: string;
  episode: number;
  duration: string;
  title: LocalizedInput;
  description: LocalizedInput;
  meta: LocalizedInput;
  youtubeUrl: string;
  thumbnail: string; // featured image URL (ImageKit)
  createdAt: string;
  updatedAt: string;
}

export interface CreateEducationVideoInput {
  id?: string;
  category: string;
  episode: number;
  duration: string;
  title: LocalizedInput;
  description: LocalizedInput;
  meta: LocalizedInput;
  youtubeUrl: string;
}

// Admin "Edit video" form: same fields as adding. A blank `id` keeps the current one.
export type UpdateEducationVideoInput = CreateEducationVideoInput;

interface EducationListResponse {
  success: boolean;
  videos: EducationVideo[];
}

interface EducationResponse {
  success: boolean;
  message?: string;
  video: EducationVideo;
}

// Public — used by the /insurance Education section
export const getEducationVideos = async (): Promise<EducationVideo[]> => {
  const data = await apiRequest<EducationListResponse>("/api/education");

  return data.videos;
};

// Admin — used by the admin table
export const getAdminEducationVideos = async (): Promise<EducationVideo[]> => {
  const data = await apiRequest<EducationListResponse>("/api/admin/education");

  return data.videos;
};

// Admin — one video (pre-fills the edit form). `_id` is the MongoDB document id.
export const getAdminEducationVideoById = async (
  _id: string,
): Promise<EducationVideo> => {
  const data = await apiRequest<EducationResponse>(
    `/api/admin/education/${encodeURIComponent(_id)}`,
  );

  return data.video;
};

// Sent as multipart/form-data: the text fields go in one JSON "data" field and the
// featured image goes in "thumbnail". The server uploads the image to ImageKit.
export const createEducationVideo = async (
  input: CreateEducationVideoInput,
  thumbnail: File,
): Promise<EducationVideo> => {
  const formData = new FormData();

  formData.append("data", JSON.stringify(input));
  formData.append("thumbnail", thumbnail);

  const data = await apiRequest<EducationResponse>("/api/admin/education", {
    method: "POST",
    body: formData,
  });

  return data.video;
};

// Same multipart format as createEducationVideo, but the featured image is optional:
// send a file only to replace the saved image.
export const updateEducationVideo = async (
  _id: string,
  input: UpdateEducationVideoInput,
  thumbnail: File | null,
): Promise<EducationVideo> => {
  const formData = new FormData();

  formData.append("data", JSON.stringify(input));

  if (thumbnail) {
    formData.append("thumbnail", thumbnail);
  }

  const data = await apiRequest<EducationResponse>(
    `/api/admin/education/${encodeURIComponent(_id)}`,
    {
      method: "PUT",
      body: formData,
    },
  );

  return data.video;
};

// `_id` is the MongoDB document id (not the slug `id`)
export const deleteEducationVideo = async (_id: string): Promise<void> => {
  await apiRequest<{ success: boolean }>(`/api/admin/education/${_id}`, {
    method: "DELETE",
  });
};
