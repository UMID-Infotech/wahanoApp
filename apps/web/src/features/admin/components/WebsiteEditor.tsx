import { getServices } from "@/shared/api/serviceMaster";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import {
  termLanguages,
  type TermLocale,
  type TermText,
} from "@/shared/api/website";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import { fetchTerms, saveAndVerifyTerms } from "../termsAdmin";

const key = ["admin-global-terms"] as const;
const card = "space-y-4 rounded-2xl border bg-card p-5 shadow-sm";
const date = (value: string) =>
  new Date(value).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) +
  " IST";
export function WebsiteEditor() {
  const client = useQueryClient();
  const query = useQuery({
    queryKey: key,
    queryFn: () => fetchTerms(apiRequest),
  });
  const history = query.data ?? [],
    current = history[0],
    version = current?._id ?? 0;
  const [serviceId, choose] = useState("");
  const services = useQuery({
    queryKey: ["terms-services"],
    queryFn: () => getServices(true),
  });
  const policies = current?.serviceTerms ?? [];
  const unused =
    services.data?.filter(
      (s) => !policies.some((p) => p.serviceId === s._id),
    ) ?? [];
  const selected = policies.find((p) => p.serviceId === serviceId);
  const source = serviceId ? selected : current;
  const [draft, setDraft] = useState<{
    baseVersion: number;
    text: TermText;
    active?: boolean;
  }>();
  const active = draft?.active ?? selected?.active ?? true;
  function switchTo(id: string) {
    if (!busy && !draft) {
      choose(id);
      confirm(false);
      tell("");
      select("en");
    }
  }
  const [locale, select] = useState<TermLocale>("en");
  const [busy, lock] = useState(false);
  const [notice, tell] = useState("");
  const [more, setMore] = useState(true);
  const [reviewed, confirm] = useState(false);
  const text = draft?.text ?? source ?? { en: "", hi: "", hinglish: "" };
  const stale = !!draft && draft.baseVersion !== version;
  const reviewTranslations =
    !!source &&
    text.en.trim() !== source.en &&
    !!(text.hi.trim() || text.hinglish.trim());
  async function save() {
    if (!draft || busy || stale || (reviewTranslations && !reviewed)) return;
    lock(true);
    tell("");
    try {
      const rows = await saveAndVerifyTerms(
        apiRequest,
        draft.baseVersion,
        draft.text,
        serviceId ? { serviceId, active } : undefined,
      );
      client.setQueryData(key, rows);
      setDraft(undefined);
      setMore(true);
      confirm(false);
      void client.invalidateQueries({ queryKey: ["global-terms"] });
      tell("Published version " + rows[0]!._id + " for all services.");
    } catch (e) {
      tell(e instanceof Error ? e.message : "Could not publish terms.");
      void query.refetch();
    } finally {
      lock(false);
    }
  }
  async function older() {
    const last = history.at(-1);
    if (!last || busy) return;
    lock(true);
    try {
      const rows = await fetchTerms(apiRequest, last._id);
      client.setQueryData(key, [...history, ...rows]);
      setMore(rows.length === 10);
    } catch {
      tell("Could not load earlier versions. Please retry.");
    } finally {
      lock(false);
    }
  }
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Global Terms &amp; Conditions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Payment terms are required. Service terms are optional. Each
          publication creates a new shared version for mobile and web.
        </p>
      </header>
      {query.isPending ? (
        <p>Loading terms…</p>
      ) : query.isError ? (
        <Button onClick={() => void query.refetch()}>
          Retry loading terms
        </Button>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <Button disabled={busy || !!draft} onClick={() => switchTo("")}>
              {current ? "Edit Payment T&C" : "Create Payment T&C"}
            </Button>
            <Button
              variant="outline"
              disabled={!current || busy || !!draft || !unused.length}
              onClick={() => switchTo(unused[0]!._id)}
            >
              Create Service T&amp;C
            </Button>
          </div>
          {services.isError && (
            <Button onClick={() => void services.refetch()}>
              Retry loading services
            </Button>
          )}
          {policies.map((p) => (
            <div key={p.serviceId} className="flex items-center gap-3">
              <span>
                {p.name} · {p.active ? "Active" : "Inactive"}
              </span>
              <Button
                variant="outline"
                disabled={busy || !!draft}
                onClick={() => switchTo(p.serviceId)}
              >
                Edit service terms
              </Button>
            </div>
          ))}
          <section className={card}>
            {serviceId ? (
              <div className="flex gap-3 flex-wrap">
                {selected ? (
                  <strong>{selected.name}</strong>
                ) : (
                  <select
                    className="rounded border p-2"
                    aria-label="Service"
                    disabled={busy || !!draft}
                    value={serviceId}
                    onChange={(e) => switchTo(e.target.value)}
                  >
                    {unused.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                )}
                <label>
                  <input
                    type="checkbox"
                    checked={active}
                    disabled={busy || stale}
                    onChange={(e) =>
                      setDraft({
                        baseVersion: version,
                        text,
                        active: e.target.checked,
                      })
                    }
                  />{" "}
                  Active service terms
                </label>
              </div>
            ) : (
              <strong>Payment Terms &amp; Conditions</strong>
            )}
            <p className="font-semibold">
              {current
                ? "Version " +
                  version +
                  " · Published " +
                  date(current.publishedAt)
                : "No global terms published. New payments are blocked."}
            </p>
            <p className="text-sm">
              English is required. Leave a translation blank to display English.
              Publishing a change requires fresh acceptance at the next
              checkout.
            </p>
            <div className="flex flex-wrap gap-2">
              {termLanguages.map((l) => (
                <Button
                  key={l.id}
                  variant={locale === l.id ? "default" : "outline"}
                  aria-pressed={locale === l.id}
                  onClick={() => select(l.id)}
                >
                  {l.label}
                </Button>
              ))}
            </div>
            <label className="grid gap-2 text-sm font-medium">
              {termLanguages.find((l) => l.id === locale)?.label} terms
              <Textarea
                className="min-h-60"
                value={text[locale]}
                maxLength={30000}
                disabled={busy || stale}
                onChange={(e) => {
                  confirm(false);
                  tell("");
                  setDraft({
                    baseVersion: version,
                    active,
                    text: {
                      en: text.en,
                      hi: text.hi,
                      hinglish: text.hinglish,
                      [locale]: e.target.value,
                    },
                  });
                }}
              />
            </label>
            <details>
              <summary className="cursor-pointer font-semibold">
                Preview{" "}
                {locale !== "en" && !text[locale].trim()
                  ? "(English fallback)"
                  : ""}
              </summary>
              <p className="mt-3 whitespace-pre-wrap break-words">
                {text[locale].trim() ||
                  text.en.trim() ||
                  "Enter English terms first."}
              </p>
            </details>
            {reviewTranslations && (
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={reviewed}
                  onChange={(e) => confirm(e.target.checked)}
                />
                I reviewed the translations against the updated English terms.
              </label>
            )}
            {stale && (
              <p role="alert">
                A newer version exists. Discard this draft and review the latest
                text before editing.
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Button
                disabled={
                  busy ||
                  !draft ||
                  !text.en.trim() ||
                  stale ||
                  (reviewTranslations && !reviewed)
                }
                onClick={() => void save()}
              >
                {busy
                  ? "Please wait…"
                  : current
                    ? "Publish new version"
                    : "Publish terms"}
              </Button>
              {draft && (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={() => {
                    setDraft(undefined);
                    tell("");
                    confirm(false);
                  }}
                >
                  Discard draft
                </Button>
              )}
            </div>
            {notice && <p role="status">{notice}</p>}
          </section>
          <section className={card}>
            <h2 className="text-lg font-bold">Version history</h2>
            {history.length === 0 && <p>No versions yet.</p>}
            {history.map((row) => (
              <details key={row._id}>
                <summary className="cursor-pointer">
                  Version {row._id} · {date(row.publishedAt)}
                </summary>
                {row.serviceTerms?.map((p) => (
                  <details key={p.serviceId}>
                    <summary>
                      {p.name} · {p.active ? "Active" : "Inactive"}
                    </summary>
                    {termLanguages.map((l) => (
                      <p key={l.id} className="whitespace-pre-wrap">
                        {l.label} · {p[l.id] || "English fallback"}
                      </p>
                    ))}
                  </details>
                ))}
                {termLanguages.map((l) => (
                  <div key={l.id} className="mt-3">
                    <strong>{l.label}</strong>
                    <p className="whitespace-pre-wrap break-words">
                      {row[l.id] || "English fallback"}
                    </p>
                  </div>
                ))}
              </details>
            ))}
            {more && history.length >= 10 && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => void older()}
              >
                Earlier versions
              </Button>
            )}
          </section>
        </>
      )}
    </div>
  );
}
