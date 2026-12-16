import { useState, useEffect } from "react";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { AdminSearch, PagedList } from "./AdminControls";
import { ConfirmAction } from "./AdminControls";
import { stamp, select } from "../accessFormat";
import { ROLE_LABELS, ROLES } from "@/shared/types/auth";

function displayChange(key: string, value: unknown) {
  if (key === "role" && value === ROLES.OFF_ROLE_AGENT)
    return ROLE_LABELS.off_role_agent;
  return JSON.stringify(value) ?? "—";
}

export function Dates({
  from,
  to,
  setFrom,
  setTo,
}: {
  from: string;
  to: string;
  setFrom: (s: string) => void;
  setTo: (s: string) => void;
}) {
  return (
    <>
      {(["From", "To"] as const).map((k) => (
        <label
          key={k}
          className="flex items-center gap-2 text-xs text-copy-600"
        >
          {k}
          <input
            className={select + " min-w-0"}
            type="date"
            value={k === "From" ? from : to}
            min={k === "To" ? from : undefined}
            max={k === "From" ? to : undefined}
            onChange={(e) => {
              if (e.target.validity.valid)
                (k === "From" ? setFrom : setTo)(e.target.value);
            }}
          />
        </label>
      ))}
    </>
  );
}
type Rule = {
  phone: string;
  reason: string;
  blocked: boolean;
  updatedAt: string;
};
export function Numbers() {
  const [rows, setRows] = useState<Rule[]>([]),
    [phone, setPhone] = useState(""),
    [reason, setReason] = useState(""),
    [mode, setMode] = useState("blacklist"),
    [q, setQ] = useState(""),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false),
    [confirm, setConfirm] = useState(false),
    [filter, setFilter] = useState("");
  const load = async () =>
    setRows(
      (await apiRequest<{ rows: Rule[] }>("/api/admin/access/numbers")).rows,
    );
  useEffect(() => {
    void load().catch((e) => setError(e.message));
  }, []);
  async function save() {
    setSaving(true);
    setError("");
    try {
      await apiRequest("/api/admin/access/numbers", {
        method: "PUT",
        body: { phone, reason, blocked: mode === "blacklist" },
      });
      setPhone("");
      setReason("");
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="space-y-5">
      <p className="text-sm text-copy-600">
        Blacklisting prevents login and registration, and ends existing
        sessions. Whitelisting removes the number restriction. Account blocks
        still apply.
      </p>
      <form
        className="flex flex-wrap items-end gap-3 rounded-xl bg-brand-50 p-4 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          setConfirm(true);
        }}
      >
        <label className="grid gap-1">
          Mobile number
          <Input
            type="tel"
            maxLength={20}
            placeholder="+91 98765 43210"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </label>
        <label className="grid gap-1">
          List
          <select
            className={select}
            value={mode}
            onChange={(e) => setMode(e.target.value)}
          >
            <option value="blacklist">Blacklist</option>
            <option value="whitelist">Whitelist</option>
          </select>
        </label>
        <label className="grid min-w-40 flex-1 gap-1">
          Reason
          <Input
            required
            maxLength={200}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason for change"
          />
        </label>
        <Button disabled={saving || !reason.trim()}>Save rule</Button>
      </form>
      {confirm && (
        <ConfirmAction
          title={
            mode === "blacklist"
              ? "Blacklist this number?"
              : "Whitelist this number?"
          }
          description={phone + " · " + reason}
          action="Confirm"
          close={() => setConfirm(false)}
          confirm={() => {
            setConfirm(false);
            void save();
          }}
        />
      )}
      {error && (
        <p role="alert" className="text-danger-700">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <AdminSearch
          value={q}
          onChange={setQ}
          placeholder="Search number or reason"
        />
        <select
          aria-label="Filter list"
          className={select}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Both lists</option>
          <option value="blacklist">Blacklist</option>
          <option value="whitelist">Whitelist</option>
        </select>
      </div>
      <PagedList
        key={q + filter}
        rows={rows.filter(
          (r) =>
            (!filter || filter === (r.blocked ? "blacklist" : "whitelist")) &&
            (r.phone + " " + r.reason)
              .toLowerCase()
              .includes(q.trim().toLowerCase()),
        )}
        empty="No matching mobile rules."
      >
        {(items) => (
          <div className="divide-y">
            {items.map((r) => (
              <div
                key={r.phone}
                className="flex flex-wrap items-center gap-3 py-4 text-sm"
              >
                <div>
                  <strong>+91 {r.phone}</strong>
                  <p className="text-xs text-copy-500">
                    {stamp(r.updatedAt)} IST
                  </p>
                </div>
                <b
                  className={r.blocked ? "text-danger-700" : "text-success-800"}
                >
                  {r.blocked ? "Blacklisted" : "Whitelisted"}
                </b>
                <p className="min-w-32 flex-1 break-all">{r.reason}</p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setPhone(r.phone);
                    setMode(r.blocked ? "whitelist" : "blacklist");
                    setReason("");
                    document
                      .querySelector<HTMLInputElement>('input[type="tel"]')
                      ?.focus();
                  }}
                >
                  Change list
                </Button>
              </div>
            ))}
          </div>
        )}
      </PagedList>
    </div>
  );
}
type Entry = {
  _id: string;
  identity?: string;
  actor?: string;
  user?: string;
  result: string;
  method?: string;
  at: string;
  device?: string;
  browser?: string;
  ip?: string;
  module: string;
  action: string;
  target?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
};
export function History({ login }: { login: boolean }) {
  const [q, setQ] = useState(""),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [filter, setFilter] = useState(""),
    [page, setPage] = useState(1),
    [error, setError] = useState(""),
    [data, setData] = useState<{ rows: Entry[]; total: number }>();
  const params = new URLSearchParams({
    kind: login ? "login" : "activity",
    q,
    filter,
    from,
    to,
    page: String(page),
  }).toString();
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(() => {
      void apiRequest<{ rows: Entry[]; total: number }>(
        "/api/admin/access/history?" + params,
      )
        .then((d) => {
          if (alive) {
            setData(d);
            setError("");
          }
        })
        .catch((e) => {
          if (alive) setError(e.message);
        });
    }, 180);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [params]);
  return (
    <div className="space-y-4">
      <AdminSearch
        value={q}
        onChange={(s) => {
          setQ(s);
          setPage(1);
        }}
        placeholder={
          login
            ? "Search user, IP, device or browser"
            : "Search admin, module or record ID"
        }
      />
      <div className="flex flex-wrap items-center gap-3">
        <select
          className={select}
          aria-label="Event filter"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All events</option>
          {(login
            ? ["success", "failed", "blocked", "logout"]
            : [
                "block",
                "unblock",
                "blacklist",
                "whitelist",
                "create",
                "retry",
                "update",
                "delete",
                "status",
                "follow-up",
                "follow-ups",
                "document",
              ]
          ).map((x) => (
            <option key={x} value={x}>
              {x.toUpperCase()}
            </option>
          ))}
        </select>
        <Dates
          from={from}
          to={to}
          setFrom={(v) => {
            setFrom(v);
            setPage(1);
          }}
          setTo={(v) => {
            setTo(v);
            setPage(1);
          }}
        />
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p>Loading history…</p>
      ) : (
        <>
          <div className="divide-y border-y">
            {!data.rows.length && (
              <p className="py-8 text-center text-copy-500">
                No matching events.
              </p>
            )}
            {data.rows.map((r) => (
              <div
                key={r._id}
                className="grid gap-2 py-4 text-sm md:grid-cols-[1fr_1fr_1fr]"
              >
                <div className="min-w-0">
                  <strong className="break-all">
                    {r.identity || r.actor || r.user || "Unknown"}
                  </strong>
                  <p className="text-xs text-copy-500">{stamp(r.at)} IST</p>
                </div>
                {login ? (
                  <>
                    <div>
                      <b
                        className={
                          ["failed", "blocked"].includes(r.result)
                            ? "text-danger-700 capitalize"
                            : "text-primary capitalize"
                        }
                      >
                        {r.result}
                      </b>{" "}
                      · {r.method || "web"}
                      <p className="text-xs">{r.ip}</p>
                    </div>
                    <p>
                      {r.device || "—"} · {r.browser || "—"}
                    </p>
                  </>
                ) : (
                  <>
                    <div>
                      <strong className="capitalize">
                        {r.module} · {r.action}
                      </strong>
                      <p className="break-all text-xs">{r.target}</p>
                    </div>
                    {(r.before || r.after) && (
                      <details className="min-w-0">
                        <summary className="cursor-pointer text-primary">
                          View changes
                        </summary>
                        {Array.from(
                          new Set([
                            ...Object.keys(r.before ?? {}),
                            ...Object.keys(r.after ?? {}),
                          ]),
                        )
                          .filter(
                            (k) =>
                              JSON.stringify(r.before?.[k]) !==
                              JSON.stringify(r.after?.[k]),
                          )
                          .map((k) => (
                            <p key={k} className="mt-2 break-words text-xs">
                              <b>{k}</b>
                              <br />
                              {displayChange(k, r.before?.[k])} →{" "}
                              {displayChange(k, r.after?.[k])}
                            </p>
                          ))}
                      </details>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              {data.total} events · Page {page}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page * 20 >= data.total}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
