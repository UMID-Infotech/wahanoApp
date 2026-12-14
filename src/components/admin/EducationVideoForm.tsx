// src/components/admin/EducationVideoForm.tsx
//
// The education-video form used by BOTH
//   /admin/education/new          (mode="create")
//   /admin/education/:id/edit     (mode="edit", pre-filled from `initialVideo`)
//
// Text fields are entered in Hinglish, Hindi and English; the featured image is sent to the
// server, which uploads it to ImageKit. In edit mode the image is optional: leave it alone
// to keep the current one.
import { Link } from "@tanstack/react-router";
import { CircleAlert, ImagePlus, Wand2 } from "lucide-react";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useEducationCategories } from "@/hooks/useEducationCategories";
import {
  type CreateEducationVideoInput,
  type EducationVideo,
  type LocalizedInput,
} from "@/services/educationService";

// Keep in sync with EDUCATION_LIMITS in server/models/EducationVideo.ts
const LIMITS = {
  idMax: 80,
  titleMax: 150,
  descriptionMax: 300,
  metaMax: 80,
};

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DURATION_PATTERN = /^\d{1,3}:[0-5]\d$/;

const LANGUAGES: Array<{ code: keyof LocalizedInput; label: string }> = [
  { code: "hinglish", label: "Hinglish" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "en", label: "English" },
];

const LANGUAGE_NAMES: Record<keyof LocalizedInput, string> = {
  hinglish: "Hinglish",
  hi: "Hindi",
  en: "English",
};

const emptyLocalized = (): LocalizedInput => ({ hinglish: "", hi: "", en: "" });

const isYouTubeUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    const hosts = ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"];

    if (!hosts.includes(url.hostname)) return false;
    if (url.hostname === "youtu.be") return url.pathname.length > 1;

    return Boolean(url.searchParams.get("v")) || url.pathname.startsWith("/embed/");
  } catch {
    return false;
  }
};

function LocalizedFields({
  legend,
  value,
  onChange,
  maxLength,
  multiline = false,
  disabled,
  placeholders,
}: {
  legend: string;
  value: LocalizedInput;
  onChange: (language: keyof LocalizedInput, text: string) => void;
  maxLength: number;
  multiline?: boolean;
  disabled: boolean;
  placeholders: LocalizedInput;
}) {
  return (
    <fieldset className="space-y-3 rounded-lg border p-4">
      <legend className="px-1 text-sm font-medium">{legend}</legend>

      {LANGUAGES.map(({ code, label }) => {
        const inputId = `${legend}-${code}`.toLowerCase().replace(/\s+/g, "-");

        return (
          <div key={code} className="space-y-1.5">
            <Label htmlFor={inputId} className="text-xs text-muted-foreground">
              {label}
            </Label>

            {multiline ? (
              <Textarea
                id={inputId}
                value={value[code]}
                onChange={(event) => onChange(code, event.target.value)}
                placeholder={placeholders[code]}
                rows={2}
                maxLength={maxLength}
                disabled={disabled}
                required
              />
            ) : (
              <Input
                id={inputId}
                value={value[code]}
                onChange={(event) => onChange(code, event.target.value)}
                placeholder={placeholders[code]}
                maxLength={maxLength}
                disabled={disabled}
                required
              />
            )}
          </div>
        );
      })}
    </fieldset>
  );
}

interface EducationVideoFormProps {
  mode: "create" | "edit";
  // Required for mode="edit": the video whose values pre-fill the form
  initialVideo?: EducationVideo;
  // Called with the cleaned-up values and the newly chosen image (null = keep the current one).
  // Throw (or reject) to show the error in the form; when it resolves the parent page is
  // responsible for navigating away.
  onSubmit: (payload: CreateEducationVideoInput, imageFile: File | null) => Promise<void>;
}

export function EducationVideoForm({ mode, initialVideo, onSubmit }: EducationVideoFormProps) {
  const isEdit = mode === "edit";

  // Category names come from the admin "Category" page (falls back to education.json)
  const { categories: CATEGORY_OPTIONS } = useEducationCategories();

  const [category, setCategory] = useState(initialVideo?.category ?? CATEGORY_OPTIONS[0]?.id ?? "");
  const [episode, setEpisode] = useState(initialVideo ? String(initialVideo.episode) : "");
  const [duration, setDuration] = useState(initialVideo?.duration ?? "");
  const [youtubeUrl, setYoutubeUrl] = useState(initialVideo?.youtubeUrl ?? "");
  const [videoId, setVideoId] = useState(initialVideo?.id ?? "");
  const [title, setTitle] = useState<LocalizedInput>(() => ({
    ...(initialVideo?.title ?? emptyLocalized()),
  }));
  const [description, setDescription] = useState<LocalizedInput>(() => ({
    ...(initialVideo?.description ?? emptyLocalized()),
  }));
  const [meta, setMeta] = useState<LocalizedInput>(() => ({
    ...(initialVideo?.meta ?? emptyLocalized()),
  }));

  // Image already saved on the video (edit mode) + a newly chosen file
  const existingThumbnail = initialVideo?.thumbnail ?? "";
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Local preview of the chosen image (revoked when replaced / on leave)
  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);

    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const updateLocalized =
    (setter: React.Dispatch<React.SetStateAction<LocalizedInput>>) =>
    (language: keyof LocalizedInput, text: string) =>
      setter((current) => ({ ...current, [language]: text }));

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError("Featured image must be a JPG, PNG or WebP file.");
      event.target.value = "";
      setImageFile(null);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Featured image must be 5 MB or smaller.");
      event.target.value = "";
      setImageFile(null);
      return;
    }

    setError("");
    setImageFile(file);
  };

  // Fills "Episode 1 • 2 min" (and the Hindi version) from the episode number + duration
  const handleAutoFillMeta = () => {
    const episodeNumber = Number(episode);

    if (
      !Number.isInteger(episodeNumber) ||
      episodeNumber < 1 ||
      !DURATION_PATTERN.test(duration.trim())
    ) {
      setError("Enter a valid episode number and duration (mm:ss) first to auto-fill this field.");
      return;
    }

    const [minutesPart = "0"] = duration.trim().split(":");
    const minutes = Math.max(1, Number(minutesPart));

    setError("");
    setMeta({
      hinglish: `Episode ${episodeNumber} • ${minutes} min`,
      hi: `एपिसोड ${episodeNumber} • ${minutes} मिनट`,
      en: `Episode ${episodeNumber} • ${minutes} min`,
    });
  };

  const validate = (): string => {
    const episodeNumber = Number(episode);
    const id = videoId.trim();

    for (const [label, field, max] of [
      ["Title", title, LIMITS.titleMax],
      ["Description", description, LIMITS.descriptionMax],
      ["Meta", meta, LIMITS.metaMax],
    ] as const) {
      for (const { code } of LANGUAGES) {
        const text = field[code].trim();

        if (!text) return `${label} (${LANGUAGE_NAMES[code]}) is required.`;
        if (text.length > max) {
          return `${label} (${LANGUAGE_NAMES[code]}) must be ${max} characters or less.`;
        }
      }
    }

    if (!category) return "Please choose a category.";

    if (!Number.isInteger(episodeNumber) || episodeNumber < 1) {
      return "Episode must be a whole number of 1 or more.";
    }

    if (!DURATION_PATTERN.test(duration.trim())) {
      return "Duration must look like 02:15 (mm:ss).";
    }

    if (!isYouTubeUrl(youtubeUrl.trim())) {
      return "Enter a valid YouTube video URL.";
    }

    if (id && (id.length > LIMITS.idMax || !ID_PATTERN.test(id))) {
      return "ID may only contain lowercase letters, numbers and hyphens (e.g. what-is-wahano).";
    }

    if (!imageFile && !existingThumbnail) return "Please choose a featured image.";

    return "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSaving) return;

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setIsSaving(true);

    const trimLocalized = (value: LocalizedInput): LocalizedInput => ({
      hinglish: value.hinglish.trim(),
      hi: value.hi.trim(),
      en: value.en.trim(),
    });

    const payload: CreateEducationVideoInput = {
      category,
      episode: Number(episode),
      duration: duration.trim(),
      title: trimLocalized(title),
      description: trimLocalized(description),
      meta: trimLocalized(meta),
      youtubeUrl: youtubeUrl.trim(),
    };

    // ID is optional: when adding, the server generates it from the English title when omitted;
    // when editing, a blank ID keeps the current one.
    if (videoId.trim()) {
      payload.id = videoId.trim();
    }

    try {
      await onSubmit(payload, imageFile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save video.");
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <CircleAlert />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Video details</CardTitle>
            <CardDescription>Category, episode, duration and the YouTube link.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  disabled={isSaving}
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="episode">Episode</Label>
                <Input
                  id="episode"
                  type="number"
                  min={1}
                  step={1}
                  value={episode}
                  onChange={(event) => setEpisode(event.target.value)}
                  placeholder="e.g. 5"
                  disabled={isSaving}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (mm:ss)</Label>
                <Input
                  id="duration"
                  value={duration}
                  onChange={(event) => setDuration(event.target.value)}
                  placeholder="e.g. 02:15"
                  maxLength={6}
                  disabled={isSaving}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="youtube-url">YouTube URL</Label>
              <Input
                id="youtube-url"
                type="url"
                value={youtubeUrl}
                onChange={(event) => setYoutubeUrl(event.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                disabled={isSaving}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="video-id">
                ID <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="video-id"
                value={videoId}
                onChange={(event) => setVideoId(event.target.value)}
                placeholder="e.g. what-is-wahano"
                maxLength={LIMITS.idMax}
                disabled={isSaving}
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">
                Lowercase letters, numbers and hyphens only.{" "}
                {isEdit
                  ? "Leave blank to keep the current ID."
                  : "Leave blank to generate it from the English title."}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Featured image</CardTitle>
            <CardDescription>
              Shown as the video thumbnail. JPG, PNG or WebP, up to 5 MB — 16:9 works best. It is
              uploaded to ImageKit.
              {isEdit && " Choose a new file only if you want to replace the current image."}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="aspect-video w-full max-w-sm overflow-hidden rounded-lg border bg-muted">
              {imagePreview || existingThumbnail ? (
                <img
                  src={imagePreview || existingThumbnail}
                  alt="Featured image preview"
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">
                  <ImagePlus className="size-8" />
                  <span className="text-xs">No image selected</span>
                </div>
              )}
            </div>

            <Input
              id="thumbnail"
              type="file"
              accept={ALLOWED_IMAGE_TYPES.join(",")}
              onChange={handleImageChange}
              disabled={isSaving}
              aria-label="Featured image"
              className="max-w-sm cursor-pointer"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Content (3 languages)</CardTitle>
            <CardDescription>
              Every field is shown on the website in the language the visitor selects.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <LocalizedFields
              legend="Title"
              value={title}
              onChange={updateLocalized(setTitle)}
              maxLength={LIMITS.titleMax}
              disabled={isSaving}
              placeholders={{
                hinglish: "Wahano kaun hai?",
                hi: "Wahano कौन है?",
                en: "What is Wahano?",
              }}
            />

            <LocalizedFields
              legend="Description"
              value={description}
              onChange={updateLocalized(setDescription)}
              maxLength={LIMITS.descriptionMax}
              multiline
              disabled={isSaving}
              placeholders={{
                hinglish: "Aur drivers ke liye kyun bana hai?",
                hi: "और यह ड्राइवरों के लिए क्यों बनाया गया है?",
                en: "And why is it designed for drivers?",
              }}
            />

            <div className="space-y-2">
              <LocalizedFields
                legend="Meta line"
                value={meta}
                onChange={updateLocalized(setMeta)}
                maxLength={LIMITS.metaMax}
                disabled={isSaving}
                placeholders={{
                  hinglish: "Episode 1 • 2 min",
                  hi: "एपिसोड 1 • 2 मिनट",
                  en: "Episode 1 • 2 min",
                }}
              />

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAutoFillMeta}
                disabled={isSaving}
              >
                <Wand2 />
                Auto-fill from episode &amp; duration
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button asChild type="button" variant="outline" disabled={isSaving}>
            <Link to="/admin/education">Cancel</Link>
          </Button>

          <Button type="submit" disabled={isSaving}>
            {isSaving
              ? isEdit
                ? "Saving changes..."
                : "Uploading & saving..."
              : isEdit
                ? "Update video"
                : "Save video"}
          </Button>
        </div>
      </form>
  );
}