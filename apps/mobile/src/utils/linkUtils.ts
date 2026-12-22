// apps/mobile/src/utils/linkUtils.ts

const YOUTUBE_HOSTS = [
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
];

// Only plain HTTPS YouTube links may be opened from Admin content.
export const isSafeYoutubeUrl = (value: string | null | undefined): boolean => {
  if (!value || value.length > 2048) return false;
  try {
    const url = new URL(value.trim());
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      YOUTUBE_HOSTS.includes(url.hostname)
    );
  } catch {
    return false;
  }
};