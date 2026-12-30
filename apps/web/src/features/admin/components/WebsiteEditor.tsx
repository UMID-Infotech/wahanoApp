import { useScope } from "@/features/admin/scope";
import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { getServices, type Service } from "@/shared/api/serviceMaster";
import type { Copy } from "@/shared/api/website";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
import { select } from "../accessFormat";
import {
  fetchTerms,
  findTerms,
  saveAndVerifyTerms,
  savedTermsRows,
  selectedService,
  termLanguages,
  type TermLocale,
} from "../termsAdmin";

const card = "space-y-5 rounded-2xl border bg-card p-5 shadow-sm";
const label = "grid min-w-0 gap-2 text-sm font-medium";
const queryKey = ["edit", "service-content"] as const;
type EditorData = { services: Service[]; content: Copy[] };
type Draft = { service: string; locale: TermLocale; terms: string };

export function WebsiteEditor({ page }: { page: "terms" }) {
  const query = useQuery({
    queryKey,
    queryFn: async (): Promise<EditorData> => {
      const [services, content] = await Promise.all([
        getServices(true),
        fetchTerms(apiRequest),
      ]);
      return { services, content };
    },
  });
  const client = useQueryClient();
  const scope = useScope();
  const [creating, setCreating] = useState(false);
  const [active, setActive] = useState<boolean>();
  const [id, choose] = useState("");
  const [locale, language] = useState<TermLocale>("en");
  const [draft, setDraft] = useState<Draft>();
  const [message, notice] = useState("");
  const [error, fail] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const editor = useRef<HTMLFormElement>(null);
  const services = (query.data?.services ?? []).filter(
    (s) => !scope.id || scope.id === s._id,
  );
  // A prior local selection must never point outside the current global scope.
  const records = query.data?.content ?? [];
  const payment = { _id: "payment", name: "Payment (all services)" };
  const hasTerms = (key: string) =>
    records.some((c) => c.service === key && c.terms?.trim());
  const unused = services.filter((s) => !hasTerms(s._id));
  const options = creating ? unused : services;
  const global = id === "payment" || !services.length;
  const service = global ? "payment" : selectedService(options, id);
  const paymentRow = findTerms(records, "payment", locale);
  const isActive =
    active ??
    (global
      ? records.find((r) => r.service === "payment")
      : findTerms(records, service, locale)
    )?.termsActive ??
    true;
  const row = findTerms(records, service, locale);
  const terms =
    draft?.service === service && draft.locale === locale
      ? draft.terms
      : (row?.terms ?? "");
  const savedRows = savedTermsRows([payment, ...services], records);

  function clear() {
    notice("");
    fail("");
  }
  function changeSelection(nextId: string, nextLocale: TermLocale) {
    if (pending.current) return;
    clear();
    setActive(undefined);
    choose(nextId);
    language(nextLocale);
    setDraft(undefined);
  }
  async function save() {
    if (pending.current || !service || !terms.trim()) return;
    clear();
    pending.current = true;
    setBusy(true);
    try {
      const content = await saveAndVerifyTerms(
        apiRequest,
        service,
        locale,
        terms,
        isActive,
      );
      // Authoritative read-back updates the list and controlled editor together.
      await client.cancelQueries({ queryKey });
      client.setQueryData<EditorData>(queryKey, (previous) =>
        previous ? { ...previous, content } : previous,
      );
      setCreating(false);
      setActive(undefined);
      setDraft(undefined);
      void client.invalidateQueries({ queryKey: ["website-content"] });
      notice("Terms & conditions saved.");
    } catch (e) {
      fail(
        e instanceof Error
          ? e.message
          : "Unable to save terms. Please try again.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Terms &amp; conditions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage global payment terms and service terms. Both must be active in
          the checkout language.
        </p>
      </div>
      {query.isPending ? (
        <p>Loading…</p>
      ) : query.error && !query.data ? (
        <div role="alert" className={card}>
          <p>{query.error.message}</p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void query.refetch()}
          >
            Retry
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              disabled={busy}
              onClick={() => {
                setCreating(false);
                changeSelection("payment", locale);
              }}
            >
              {hasTerms("payment") ? "Edit Payment T&C" : "Create Payment T&C"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy || !unused.length}
              onClick={() => {
                setCreating(true);
                changeSelection(unused[0]!._id, locale);
              }}
            >
              Create Service T&amp;C
            </Button>
          </div>
          <div role="status" className="space-y-1 text-sm text-destructive">
            {(!paymentRow?.terms?.trim() ||
              paymentRow.termsActive === false) && (
              <p>
                Payment Terms &amp; Conditions are missing or inactive for this
                language.
              </p>
            )}
            {services
              .filter((s) => {
                const r = findTerms(records, s._id, locale);
                return !r?.terms?.trim() || r.termsActive === false;
              })
              .map((s) => (
                <p key={s._id}>
                  {s.name} — Service Terms &amp; Conditions are missing or
                  inactive for this language.
                </p>
              ))}
          </div>
          <form
            ref={editor}
            className={card}
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
              {global ? (
                <strong>Global Payment T&amp;C</strong>
              ) : (
                <label className={label}>
                  Service
                  <select
                    required
                    value={service}
                    className={select + " w-full min-w-0"}
                    onChange={(e) => changeSelection(e.target.value, locale)}
                  >
                    {options.map((s) => (
                      <option value={s._id} key={s._id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label className={label}>
                Language
                <select
                  className={select}
                  value={locale}
                  onChange={(e) =>
                    changeSelection(service, e.target.value as TermLocale)
                  }
                >
                  {termLanguages.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
            </fieldset>
            <label className="flex gap-2 text-sm">
              <input
                disabled={busy}
                type="checkbox"
                checked={isActive}
                onChange={(e) => setActive(e.target.checked)}
              />
              Active for mobile payments{" "}
              {global ? "(all payment translations)" : "(selected language)"}
            </label>
            <label className={label}>
              Terms &amp; conditions
              <Textarea
                required
                disabled={busy}
                name={page}
                rows={10}
                maxLength={30000}
                value={terms}
                onChange={(e) => {
                  clear();
                  setDraft({ service, locale, terms: e.target.value });
                }}
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Mobile payments require saved terms for the selected service and
                language.
              </p>
              <Button
                type="submit"
                disabled={busy || !service || !terms.trim()}
              >
                {busy ? "Saving…" : "Save changes"}
              </Button>
            </div>
            {message && (
              <p role="status" className="text-sm font-medium text-green-700">
                {message}
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            )}
          </form>

          <section className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">
                Saved Terms &amp; Conditions
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy || query.isFetching}
                onClick={() => {
                  clear();
                  void query.refetch();
                }}
              >
                {query.isFetching ? "Refreshing…" : "Refresh"}
              </Button>
            </div>
            {query.error && (
              <p role="alert" className="text-sm text-destructive">
                Unable to refresh saved terms: {query.error.message}
              </p>
            )}
            {savedRows.length ? (
              <Table className="min-w-[620px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Terms &amp; conditions</TableHead>
                    <TableHead>Last updated</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {savedRows.map(
                    ({ service: item, language: lang, row: saved }) => (
                      <TableRow key={item._id + ":" + lang.id}>
                        <TableCell className="font-medium">
                          {item.name}
                          {saved.termsActive === false ? " (inactive)" : ""}
                        </TableCell>
                        <TableCell>{lang.label}</TableCell>
                        <TableCell>
                          <p className="max-w-xl whitespace-pre-wrap break-words">
                            {saved.terms!.length > 160
                              ? saved.terms!.slice(0, 160) + "…"
                              : saved.terms}
                          </p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {saved.updatedAt
                            ? new Date(saved.updatedAt).toLocaleString(
                                "en-IN",
                                {
                                  timeZone: "Asia/Kolkata",
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                },
                              )
                            : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={busy}
                            aria-label={
                              "Edit " + item.name + " " + lang.label + " terms"
                            }
                            onClick={() => {
                              setCreating(false);
                              changeSelection(item._id, lang.id);
                              editor.current?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                              });
                            }}
                          >
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ),
                  )}
                </TableBody>
              </Table>
            ) : (
              <p className="py-4 text-sm text-muted-foreground">
                No terms have been saved for the selected services yet.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
