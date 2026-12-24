import { DEFAULT_CONTENT_LOCALE } from "../constants/homeConstants";
import { pickLocalized, type LocalizedText } from "../utils/localizedText";
import { apiRequest } from "./apiClient";
import { youtubeId } from "./tutorials";

type VideoRecord = {
  id: string;
  category: string;
  episode: number;
  duration: string;
  title: LocalizedText;
  description: LocalizedText;
  youtubeUrl: string;
  thumbnail: string;
};

export type EducationVideo = Omit<VideoRecord, "title" | "description"> & {
  title: string;
  description: string;
};

export async function fetchEducationVideos(): Promise<EducationVideo[]> {
  const data = await apiRequest<{ videos: VideoRecord[] }>("/api/education");
  if (!Array.isArray(data?.videos))
    throw new Error("Invalid education response");
  // Retain the server's episode order. Upgrade legacy HTTP links before validation.
  return data.videos.flatMap((video) => {
    const url = video.youtubeUrl?.trim().replace(/^http:\/\//i, "https://");
    if (!video.id || !url || !youtubeId(url)) return [];
    return [
      {
        ...video,
        youtubeUrl: url,
        title:
          pickLocalized(video.title, DEFAULT_CONTENT_LOCALE) ||
          `Episode ${video.episode}`,
        description: pickLocalized(video.description, DEFAULT_CONTENT_LOCALE),
      },
    ];
  });
}

export async function fetchEducationCategories() {
  const data = await apiRequest<{
    categories: { id: string; label: LocalizedText }[];
  }>("/api/education/categories");
  if (!Array.isArray(data?.categories))
    throw new Error("Invalid categories response");
  return data.categories.map(({ id, label }) => ({
    id,
    label: pickLocalized(label, DEFAULT_CONTENT_LOCALE) || id,
  }));
}
