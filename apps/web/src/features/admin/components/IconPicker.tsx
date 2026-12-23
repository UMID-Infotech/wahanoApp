import { useRef, useState } from "react";
import { apiRequest } from "@/shared/api/api";

type Library = { icons: { url: string; name: string }[]; more: boolean };
const action =
  "rounded-lg border px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary disabled:opacity-50";
const modes = ["Upload", "CDN URL", "Media Library"] as const;
const limit = 500 * 1024;
export function remote(s: string) {
  try {
    const url = new URL(s);
    return (
      s.length <= 500 &&
      /^https:\/\/[^\s\\]+$/i.test(s) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
async function renderIcon(file: File) {
  if (
    file.size > limit ||
    !["image/svg+xml", "image/webp", "image/png"].includes(file.type)
  )
    throw Error("Choose a PNG, WebP or SVG up to 500 KB.");
  // Decode in an isolated image context. Never inject SVG into the DOM.
  const src = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = src;
    await image.decode().catch(() => {
      throw Error("Cannot read this image.");
    });
    const { naturalWidth: w, naturalHeight: h } = image;
    if (!w || !h || w * h > 16777216)
      throw Error("Invalid or oversized image dimensions.");
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Image conversion is unavailable.");
    const scale = 512 / Math.max(w, h);
    ctx.drawImage(
      image,
      (512 - w * scale) / 2,
      (512 - h * scale) / 2,
      w * scale,
      h * scale,
    );
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!blob || blob.size > limit)
      throw Error("Processed icon exceeds 500 KB. Try a simpler image.");
    return blob;
  } finally {
    URL.revokeObjectURL(src);
  }
}

export function IconPicker({
  value,
  onChange,
  label = "Service icon",
  endpoint,
  busy,
  setBusy,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  endpoint: string;
  busy: boolean;
  setBusy: (busy: boolean) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [mode, select] = useState<(typeof modes)[number]>("Upload");
  const [library, show] = useState<Library>();
  const [page, at] = useState(0);
  const [error, fail] = useState("");
  const [broken, mark] = useState("");
  function apply(url: string) {
    onChange(url);
    mark("");
    fail("");
  }
  async function run(fn: () => Promise<void>) {
    setBusy(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      fail(e instanceof Error ? e.message : "Please retry.");
    } finally {
      setBusy(false);
    }
  }
  function browse(n: number) {
    void run(async () => {
      const result = await apiRequest<Library>(endpoint + "?page=" + n);
      show(result);
      at(n);
    });
  }
  return (
    <fieldset
      className="min-w-0 space-y-3 rounded-xl border p-4 sm:col-span-2"
      disabled={busy}
    >
      <legend className="px-1 font-semibold">{label}</legend>
      <div className="flex items-center gap-3">
        <div className="grid size-16 shrink-0 place-items-center rounded-xl border bg-section">
          {remote(value) && broken !== value ? (
            <img
              key={value}
              alt={label + " preview"}
              referrerPolicy="no-referrer"
              className="size-12 object-contain"
              src={value}
              onError={() => mark(value)}
            />
          ) : (
            <span className="text-xs text-muted-foreground">Icon</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm">
            {value
              ? "Choose a replacement or remove the icon."
              : "Optional · 512 × 512 px recommended"}
          </p>
          {value && (
            <p className="truncate text-xs text-muted-foreground" title={value}>
              {value}
            </p>
          )}
          {value && broken === value && (
            <p role="status">Preview unavailable. Check the URL.</p>
          )}
        </div>
        {value && (
          <button type="button" className={action} onClick={() => apply("")}>
            Remove
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {modes.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={m === mode}
            className={
              m === mode
                ? "rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"
                : action
            }
            onClick={() => {
              if (m === "Upload") fileInput.current?.click();
              select(m);
              fail("");
              if (m === "Media Library") browse(0);
            }}
          >
            {m}
          </button>
        ))}
      </div>
      <input
        aria-label={"Upload " + label.toLowerCase()}
        type="file"
        accept="image/png,image/webp,image/svg+xml"
        ref={fileInput}
        hidden
        onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          if (file)
            void run(async () => {
              const body = new FormData();
              body.append("icon", await renderIcon(file), "service.png");
              const result = await apiRequest<{ url: string }>(endpoint, {
                method: "POST",
                body,
              });
              apply(result.url);
            });
        }}
      />
      {mode === "Upload" ? (
        <>
          <p className="text-xs text-muted-foreground">
            PNG, WebP or SVG · 500 KB max · Saved immediately to ImageKit as a
            512 × 512 PNG. Save the form to apply it.
          </p>
        </>
      ) : mode === "CDN URL" ? (
        <input
          aria-label={label + " CDN URL"}
          type="text"
          inputMode="url"
          maxLength={500}
          value={value}
          placeholder="https://…"
          className="w-full rounded-lg border bg-surface p-2 text-sm"
          onChange={(e) => apply(e.target.value.trim())}
        />
      ) : (
        library && (
          <>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {library.icons.map((i) => (
                <button
                  type="button"
                  className="rounded-lg border p-2 hover:bg-secondary aria-pressed:border-primary"
                  key={i.url}
                  aria-pressed={value === i.url}
                  onClick={() => apply(i.url)}
                >
                  <img
                    alt=""
                    loading="lazy"
                    className="mx-auto size-10 object-contain"
                    src={i.url}
                  />
                  <span className="block truncate text-xs">{i.name}</span>
                </button>
              ))}
            </div>
            {!library.icons.length && <p>No icons in this folder yet.</p>}
            <div className="flex gap-2">
              {page > 0 && (
                <button
                  type="button"
                  className={action}
                  onClick={() => browse(page - 1)}
                >
                  Previous
                </button>
              )}
              {library.more && (
                <button
                  type="button"
                  className={action}
                  onClick={() => browse(page + 1)}
                >
                  Next
                </button>
              )}
            </div>
          </>
        )
      )}
      {busy && <p role="status">Working…</p>}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
