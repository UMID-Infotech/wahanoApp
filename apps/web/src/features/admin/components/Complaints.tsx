import { useScope } from "@/features/admin/scope";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/shared/context/AuthContext";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { date } from "@/features/admin/purchases";
import { periods, rangeFor } from "@/features/admin/period";

const base = "/api/admin/complaints";
const initial = { q: "", status: "", service: "", ...rangeFor("all") };
const field = "min-w-0 rounded-lg border bg-card px-3 py-2 text-sm";
type Row = {
  id: string;
  driver: string;
  name?: string;
  phone?: string;
  service?: string;
  description: string;
  created: string;
  status: string;
};
type Result = {
  rows: Row[];
  matched: number;
  total: number;
  counts: Record<string, number>;
  services: { _id: string; name: string }[];
};
type Detail = Row & {
  version: number;
  resolution?: string;
  history: { status: string; at: string; by: string; remarks?: string }[];
  next: string[];
};

export function Complaints() {
  const { user } = useAuth();
  const [driver, setDriver] = useState("");
  const [filters, set] = useState(initial);
  const [search, type] = useState("");
  const [page, go] = useState(1);
  const [selected, open] = useState("");
  const [notice, say] = useState("");
  const scope = useScope();
  const { mode, ...params } = filters;
  if (scope.id) params.service = scope.id;
  const path =
    base +
    (driver ? "/driver/" + driver : "") +
    "?" +
    new URLSearchParams({ ...params, page: String(page) });
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["complaints", user?.id, path],
    queryFn: () => apiRequest<Result>(path),
    retry: false,
  });
  function update(change: Partial<typeof initial>) {
    set({ ...filters, ...change });
    go(1);
    open("");
    say("");
  }
  function reset(id = "") {
    setDriver(id);
    type("");
    update(initial);
  }
  return (
    <main className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            {driver ? "Driver complaint history" : "Complaints & support"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {driver && data?.rows[0]?.name ? data.rows[0].name + " · " : ""}
            Submission dates in IST
          </p>
        </div>
        {driver && (
          <Button variant="outline" onClick={() => reset()}>
            All complaints
          </Button>
        )}
      </header>
      <form
        className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 xl:grid-cols-4"
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: search.trim() });
        }}
      >
        <input
          maxLength={100}
          className={field + " sm:col-span-2"}
          aria-label="Search complaints"
          placeholder="Complaint ID, driver, mobile or text"
          value={search}
          onChange={(e) => type(e.target.value)}
        />
        {!scope.shared && (
          <select
            aria-label="Service"
            className={field}
            disabled={!!scope.id}
            value={params.service}
            onChange={(e) => update({ service: e.target.value })}
          >
            <option value="">All services</option>
            {data?.services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Submission date"
          className={field}
          value={mode}
          onChange={(e) => update(rangeFor(e.target.value))}
        >
          {Object.entries(periods).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        {mode === "custom" &&
          (["from", "to"] as const).map((k) => (
            <label className="grid gap-1 text-xs capitalize" key={k}>
              {k}
              <input
                type="date"
                className={field}
                value={filters[k]}
                onChange={(e) => update({ [k]: e.target.value })}
              />
            </label>
          ))}
        <Button type="submit">Search</Button>
        <Button type="button" variant="outline" onClick={() => reset(driver)}>
          Clear filters
        </Button>
      </form>
      {notice && <p role="status">{notice}</p>}
      {isPending ? (
        <p>Loading complaints…</p>
      ) : error ? (
        <Button variant="outline" onClick={() => void refetch()}>
          {error.message} · Retry
        </Button>
      ) : (
        <>
          <section
            aria-label="Filter by status"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6"
          >
            {Object.entries({ "": data.total, ...data.counts }).map(
              ([k, v]) => (
                <button
                  type="button"
                  key={k}
                  aria-pressed={filters.status === k}
                  onClick={() => update({ status: k })}
                  className={
                    "rounded-xl border p-3 text-left text-sm " +
                    (filters.status === k
                      ? "bg-brand-800 text-primary-foreground"
                      : "bg-card hover:bg-muted")
                  }
                >
                  {k || "All statuses"}
                  <strong className="block text-2xl tabular-nums">{v}</strong>
                </button>
              ),
            )}
          </section>
          <div className="divide-y rounded-xl border bg-card">
            {!data.rows.length && (
              <p className="p-5">No matching complaints.</p>
            )}
            {data.rows.map((r) => (
              <article className="min-w-0 p-4 text-sm" key={r.id}>
                <button
                  type="button"
                  className="grid w-full min-w-0 gap-3 text-left sm:grid-cols-2 lg:grid-cols-4"
                  aria-expanded={selected === r.id}
                  onClick={() => {
                    say("");
                    open(selected === r.id ? "" : r.id);
                  }}
                >
                  <span className="break-words">
                    <strong>{r.name || "Driver unavailable"}</strong>
                    <br />
                    {r.phone || "—"}
                  </span>
                  <span className="break-words">
                    {r.service || "Service unavailable"}
                    <br />
                    {date(r.created)}
                  </span>
                  <span className="min-w-0">
                    <span className="block break-all text-xs text-muted-foreground">
                      CMP-{r.id}
                    </span>
                    <span className="line-clamp-2 break-words">
                      {r.description}
                    </span>
                  </span>
                  <span className="lg:text-right">
                    <strong>{r.status}</strong>
                    <br />
                    <span className="underline">
                      {selected === r.id ? "Hide details" : "View details"}
                    </span>
                  </span>
                </button>
                {selected === r.id && (
                  <ComplaintDetails
                    id={r.id}
                    manage={
                      user?.role === "admin" ||
                      !!user?.reviewPermissions?.includes("manageComplaints")
                    }
                    history={driver ? undefined : () => reset(r.driver)}
                    saved={(message) => {
                      say(message);
                      if (filters.status) {
                        set({ ...filters, status: "" });
                        go(1);
                        open("");
                      }
                    }}
                  />
                )}
              </article>
            ))}
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() => {
                go(page - 1);
                open("");
              }}
            >
              Previous
            </Button>
            {data.matched} {data.matched === 1 ? "complaint" : "complaints"} ·
            Page {page} of {Math.max(1, Math.ceil(data.matched / 20))}
            <Button
              variant="outline"
              disabled={page * 20 >= data.matched}
              onClick={() => {
                go(page + 1);
                open("");
              }}
            >
              Next
            </Button>
          </footer>
        </>
      )}
    </main>
  );
}
function ComplaintDetails({
  id,
  manage,
  history,
  saved,
}: {
  id: string;
  manage: boolean;
  history?: (() => void) | undefined;
  saved: (s: string) => void;
}) {
  const cache = useQueryClient();
  const path = base + "/" + id;
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["complaints", "detail", id],
    queryFn: () => apiRequest<Detail>(path),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const action = useMutation({
    mutationFn: (body: { version: number; status: string; remarks: string }) =>
      apiRequest<{ status: string; notified: boolean }>(path + "/status", {
        method: "PATCH",
        body,
      }),
    onSuccess: async (result) => {
      saved(
        "Saved · " +
          result.status +
          (result.notified ? "" : " · Driver notification could not be saved."),
      );
      await cache.invalidateQueries({ queryKey: ["complaints"] });
    },
  });
  if (isPending) return <p>Loading details…</p>;
  if (error)
    return (
      <Button onClick={() => void refetch()}>{error.message} · Retry</Button>
    );
  return (
    <div className="mt-4 space-y-4 rounded-xl bg-muted p-4 break-words">
      <h2 className="font-semibold">Complaint details · {data.status}</h2>
      <p className="whitespace-pre-wrap">{data.description}</p>
      {data.resolution && (
        <p className="whitespace-pre-wrap">
          <strong>
            {data.status === "In Progress"
              ? "Previous resolution"
              : "Resolution"}
          </strong>{" "}
          · {data.resolution}
        </p>
      )}
      {history && (
        <Button variant="outline" onClick={history}>
          Driver history
        </Button>
      )}
      <h3 className="font-semibold">Status history</h3>
      {!data.history.length && <p>No earlier updates recorded.</p>}
      <ol className="space-y-3 border-l pl-4">
        {data.history.map((h, i) => (
          <li key={i}>
            <strong>{h.status}</strong> · {date(h.at)} · {h.by}
            {h.remarks && <p className="whitespace-pre-wrap">{h.remarks}</p>}
          </li>
        ))}
      </ol>
      {manage && data.next.length > 0 && (
        <form
          key={data.version}
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const values = new FormData(e.currentTarget);
            action.mutate({
              version: data.version,
              status: String(values.get("status")),
              remarks: String(values.get("remarks") ?? ""),
            });
          }}
        >
          <label className="grid gap-1">
            Next status
            <select className={field} name="status" required defaultValue="">
              <option value="" disabled>
                Select status
              </option>
              {data.next.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1">
            Remarks{" "}
            {data.status === "In Progress"
              ? "(required for resolution)"
              : "(optional)"}
            <textarea
              className={field}
              name="remarks"
              maxLength={2000}
              required={data.status === "In Progress"}
            />
          </label>
          <Button disabled={action.isPending} type="submit">
            Save status
          </Button>
          {action.error && (
            <div role="alert">
              {action.error.message}{" "}
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  action.reset();
                  void refetch();
                }}
              >
                Refresh complaint
              </Button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
