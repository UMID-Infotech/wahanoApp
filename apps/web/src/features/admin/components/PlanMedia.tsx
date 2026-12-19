import { useState, useEffect } from "react";
import type {
  MediaFiles,
  MediaKey,
  SafarSurakshaPlan,
} from "@/shared/api/safarSurakshaPlanService";
import { Input } from "@/shared/components/ui/input";

function Asset({
  title,
  file,
  saved,
  change,
  thumbnail = false,
}: {
  title: string;
  file: File | undefined;
  saved: string | undefined;
  change: (file: File) => void;
  thumbnail?: boolean;
}) {
  const [url, preview] = useState("");
  const [size, measure] = useState("");
  useEffect(() => {
    measure("");
    if (!file) {
      preview(saved ?? "");
      return;
    }
    const src = URL.createObjectURL(file);
    preview(src);
    return () => URL.revokeObjectURL(src);
  }, [file, saved]);
  return (
    <div className="space-y-2 rounded-lg border p-3">
      <label className="grid gap-2 text-sm font-medium">
        {title}
        {thumbnail && (
          <span className="font-normal text-muted-foreground">
            Recommended 1280 × 720 px (W × H, 16:9)
          </span>
        )}
        <Input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const el = e.currentTarget;
            const next = el.files?.[0];
            el.setCustomValidity("");
            if (!next) return;
            if (
              !["image/jpeg", "image/png", "image/webp"].includes(next.type) ||
              next.size > 5242880
            ) {
              el.setCustomValidity("Use a JPG, PNG or WebP up to 5 MB.");
              el.reportValidity();
              return;
            }
            change(next);
          }}
        />
      </label>
      {url ? (
        <>
          <img
            className="max-h-48 rounded-md object-contain"
            src={url}
            alt={title}
            onLoad={(e) =>
              measure(
                e.currentTarget.naturalWidth +
                  " × " +
                  e.currentTarget.naturalHeight +
                  " px",
              )
            }
            onError={() => measure("Preview unavailable")}
          />
          <span className="text-xs">{size}</span>
        </>
      ) : (
        <p className="text-xs text-muted-foreground">No image selected</p>
      )}
    </div>
  );
}
export function PlanMedia({
  files,
  save,
  initial,
  videos,
  edit,
}: {
  files: MediaFiles;
  save: (files: MediaFiles) => void;
  initial: SafarSurakshaPlan | undefined;
  videos: { webVideo: string; mobileVideo: string };
  edit: (value: typeof videos) => void;
}) {
  function asset(key: MediaKey, title: string, thumbnail = false) {
    return (
      <Asset
        title={title}
        file={files[key]}
        saved={initial?.media?.[key]}
        change={(file) => save({ ...files, [key]: file })}
        thumbnail={thumbnail}
      />
    );
  }
  return (
    <>
      {(["web", "mobile"] as const).map((channel) => {
        const mobile = channel === "mobile";
        const key = mobile ? "mobileVideo" : "webVideo";
        return (
          <section className="space-y-3 border-t pt-5" key={key}>
            <h3 className="font-semibold">
              {mobile ? "Mobile app" : "Website"} ·{" "}
              {mobile ? "Images and tutorial" : "Tutorial"}
            </h3>
            {mobile && (
              <div className="grid gap-3 sm:grid-cols-2">
                {asset("mobileBanner", "Mobile banner")}
                {asset("mobileCard", "Mobile featured image")}
              </div>
            )}
            <label className="grid gap-2 text-sm font-medium">
              YouTube video link
              <Input
                type="url"
                value={videos[key]}
                placeholder="https://www.youtube.com/watch?v=…"
                onChange={(e) => edit({ ...videos, [key]: e.target.value })}
              />
            </label>
            {asset(
              mobile ? "mobileThumbnail" : "webThumbnail",
              "Video thumbnail",
              true,
            )}
          </section>
        );
      })}
    </>
  );
}

export function validVideo(value: string) {
  try {
    const u = new URL(value);
    if (
      u.protocol !== "https:" ||
      u.username ||
      u.password ||
      u.port ||
      value.length > 2048
    )
      return false;
    const id =
      u.hostname === "youtu.be"
        ? u.pathname.slice(1)
        : ["www.youtube.com", "youtube.com", "m.youtube.com"].includes(
              u.hostname,
            )
          ? u.pathname === "/watch"
            ? u.searchParams.get("v")
            : u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)\/?$/)?.[1]
          : "";
    return !!id && /^[\w-]{11}$/.test(id);
  } catch {
    return false;
  }
}
