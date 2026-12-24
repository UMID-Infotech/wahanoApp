import { apiRequest } from "./apiClient";
import { isSafeYoutubeUrl } from "../utils/linkUtils";

export function youtubeId(value: string) {
  if (!isSafeYoutubeUrl(value)) return null;
  const url = new URL(value.trim());
  const [, kind, clip] = url.pathname.split("/");
  const id = url.hostname === "youtu.be" ? kind :
    kind === "watch" ? url.searchParams.get("v") :
    ["embed", "shorts", "live"].includes(kind) ? clip : null;
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

interface Tutorial {
  id: string;
  title: string;
  imageUri: string;
  videoUrl: string;
}

export async function fetchTutorials(): Promise<Tutorial[]> {
  const result = await apiRequest<{ tutorials?: Tutorial[] }>(
    "/api/services?channel=mobile&include=tutorials",
  );
  return (result?.tutorials ?? []).filter((item) =>
    item.id && /^https:\/\/[^/\s]+\//i.test(item.imageUri) && youtubeId(item.videoUrl)
  );
}
