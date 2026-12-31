//
// /admin/about — edit the About section shown on the Safar Suraksha website (/wahano-safar-suraksha).
// There is only one About section: the first save creates it, later saves edit it.
// The form itself lives in apps/web/src/features/admin/components/AboutForm.tsx.
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { apiRequest } from "@/shared/api/api";
import {
  type WebsiteSections,
  type SectionText,
  blankWebsiteSections,
  emptySectionText,
  websiteSectionsKey,
} from "@/shared/api/website";
import { AboutForm } from "@/features/admin/components/AboutForm";
import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { ABOUT_QUERY_KEY } from "@/shared/hooks/useAbout";
import {
  getAdminAbout,
  saveAbout,
  type About,
  type AboutInput,
} from "@/shared/api/aboutService";

export const Route = createFileRoute("/admin/about")({
  component: AdminAboutPage,
});

function AdminAboutPage() {
  const queryClient = useQueryClient();

  const [about, setAbout] = useState<About | null>(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getAdminAbout()
      .then((data) => {
        if (!cancelled) setAbout(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : "Failed to load the About section.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (payload: AboutInput): Promise<About> => {
    const saved = await saveAbout(payload);

    // The /wahano-safar-suraksha page picks up the new content straight away
    queryClient.setQueryData(ABOUT_QUERY_KEY, saved);

    return saved;
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">About Us</h1>
        <p className="mt-1 text-muted-foreground">
          Edit the “About” section of the Wahano Safar Suraksha website, in
          English, Hindi and Hinglish. Changes appear on the website right after
          saving.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-40 w-full bg-muted" />
          ))}
        </div>
      ) : loadError ? (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : (
        <AboutForm initialAbout={about} onSubmit={handleSubmit} />
      )}
      <WebsiteCopyEditor />
    </div>
  );
}

function WebsiteCopyEditor() {
  const cache = useQueryClient();
  const query = useQuery({
    queryKey: ["admin-website-sections"],
    queryFn: async () =>
      (
        await apiRequest<{ sections: WebsiteSections | null }>(
          "/api/admin/website-sections",
        )
      ).sections,
  });
  const [draft, setDraft] = useState<WebsiteSections>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const data = draft ?? query.data ?? blankWebsiteSections();
  const languages = ["en", "hi", "hinglish"] as const;
  const text = (
    label: string,
    value: SectionText,
    change: (v: SectionText) => void,
  ) => (
    <fieldset className="space-y-2">
      <legend className="font-medium">{label}</legend>
      {languages.map((lang) => (
        <label className="block text-sm" key={lang}>
          {lang}
          <textarea
            className="block w-full border rounded p-2"
            maxLength={1000}
            value={value[lang]}
            onChange={(e) => change({ ...value, [lang]: e.target.value })}
          />
        </label>
      ))}
    </fieldset>
  );
  const keys = [
    "footerDescription",
    "callbackEyebrow",
    "callbackTitle",
    "callbackDescription",
  ] as const;
  return (
    <section className="space-y-4 rounded-xl border bg-card p-5">
      <h2 className="text-xl font-semibold">Website content</h2>
      {query.isPending ? (
        <p>Loading…</p>
      ) : query.error ? (
        <p role="alert">{query.error.message}</p>
      ) : (
        <>
          {keys.map((key) => (
            <div key={key}>
              {text(key.replace(/([A-Z])/g, " $1"), data[key], (v) =>
                setDraft({ ...data, [key]: v }),
              )}
            </div>
          ))}
          <h3 className="font-semibold">Quick benefits</h3>
          {data.benefits.map((item, i) => (
            <div key={i} className="space-y-3 rounded border p-3">
              <label>
                Icon{" "}
                <select
                  value={item.icon}
                  onChange={(e) =>
                    setDraft({
                      ...data,
                      benefits: data.benefits.map((b, j) =>
                        j === i ? { ...b, icon: e.target.value } : b,
                      ),
                    })
                  }
                >
                  {["shield", "medical", "family", "digital"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              {text("Title", item.title, (v) =>
                setDraft({
                  ...data,
                  benefits: data.benefits.map((b, j) =>
                    j === i ? { ...b, title: v } : b,
                  ),
                }),
              )}
              {text("Description", item.description, (v) =>
                setDraft({
                  ...data,
                  benefits: data.benefits.map((b, j) =>
                    j === i ? { ...b, description: v } : b,
                  ),
                }),
              )}
              <button
                type="button"
                className="text-danger-600"
                onClick={() =>
                  setDraft({
                    ...data,
                    benefits: data.benefits.filter((_, j) => j !== i),
                  })
                }
              >
                Remove benefit
              </button>
            </div>
          ))}
          <button
            type="button"
            className="rounded border p-2"
            disabled={data.benefits.length >= 8}
            onClick={() =>
              setDraft({
                ...data,
                benefits: [
                  ...data.benefits,
                  {
                    icon: "shield",
                    title: emptySectionText(),
                    description: emptySectionText(),
                  },
                ],
              })
            }
          >
            Add benefit
          </button>
          <button
            type="button"
            className="block rounded bg-primary text-primary-foreground p-2"
            disabled={!draft || busy}
            onClick={async () => {
              setBusy(true);
              setMessage("");
              try {
                const saved = await apiRequest<{ sections: WebsiteSections }>(
                  "/api/admin/website-sections",
                  { method: "PUT", body: { sections: data } },
                );
                cache.setQueryData(["admin-website-sections"], saved.sections);
                cache.setQueryData(websiteSectionsKey, saved.sections);
                setDraft(undefined);
                setMessage("Website content saved.");
              } catch (e) {
                setMessage(e instanceof Error ? e.message : "Could not save.");
              } finally {
                setBusy(false);
              }
            }}
          >
            Save website content
          </button>
          {message && <p role="status">{message}</p>}
        </>
      )}
    </section>
  );
}
