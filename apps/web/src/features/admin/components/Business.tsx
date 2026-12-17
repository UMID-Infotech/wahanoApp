import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/shared/context/AuthContext";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { useScope } from "../scope";
import { rangeFor, type Period } from "../period";
import { priorRange } from "../revenue";
import { cell, money, date } from "../purchases";
import { PeriodPicker } from "./PeriodPicker";

const card = "min-w-0 rounded-2xl border bg-surface p-4 shadow-sm sm:p-5";
const field = "min-w-0 max-w-full rounded-lg border bg-surface p-2 text-sm";
const labels = {
  orders: "Orders",
  customers: "Unique buyers",
  collection: "Collected",
  custom: "Of which requests",
  revenue: "Net revenue",
  discount: "Coupons",
  wallet: "Wallet discount",
  tax: "GST",
  commission: "Commission",
  paid: "Paid commission",
  pending: "Outstanding commission",
  cost: "Procurement",
  gross: "Gross profit",
  margin: "Margin",
  missing: "Missing costs",
};
type Metrics = Partial<Record<keyof typeof labels, number | null>>;
type Entry = Metrics & {
  id: string;
  label?: string;
  source?: string;
  service?: string;
  driver?: string;
  partner?: string;
  date?: string;
  status?: string;
  plan?: string;
  isRequest?: boolean;
};
type Person = { id: string; name: string };
type Stats = Record<string, string | number>;
type Data = {
  services: { name: string; code: string }[];
  operations: Stats;
  activity: Stats;
  coins: { issued: number; redeemed: number; outstanding: number };
  states: Stats;
  totals?: Metrics;
  drivers: Person[];
  partners: Person[];
  byPartner: Entry[];
  bySource: Entry[];
  byService: Entry[];
  transactions: Entry[];
  count: number;
  trend: (Metrics & { date: string; source: string })[];
};
const keys = Object.keys(labels) as (keyof typeof labels)[];
const cash = (n: number) => money(n / 100);
function format(m: Metrics, k: keyof Metrics, raw = false) {
  const n = m[k];
  if (m.missing && ["cost", "gross", "margin"].includes(k)) return "Incomplete";
  if (n == null) return "—";
  if (["orders", "customers", "missing"].includes(k)) return String(n);
  if (k === "margin") return n + "%";
  return raw ? (n / 100).toFixed(2) : cash(n);
}
function Cards({ title, stats }: { title: string; stats: Stats }) {
  return (
    <section className={card}>
      <h2 className="mb-3 font-bold">{title}</h2>
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {Object.entries(stats).map(([label, n]) => (
          <div className="min-w-0 rounded-xl bg-canvas p-3" key={label}>
            <dt className="text-xs font-medium capitalize text-muted-foreground">
              {label}
            </dt>
            <dd className="mt-1 break-words text-lg font-bold tabular-nums">
              {n}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
const prefix = [
  "Order",
  "Date (IST)",
  "Service",
  "Plan / purpose",
  "Driver",
  "Partner",
  "Source",
  "Status",
];
const info = (r: Entry) => [
  r.id,
  date(r.date),
  r.service,
  r.plan ?? (r.isRequest ? "Request" : "—"),
  r.driver ?? "—",
  r.partner ?? "—",
  r.source,
  r.status,
];
function Breakdown({
  title,
  rows,
  details = false,
}: {
  title: string;
  rows: Entry[];
  details?: boolean;
}) {
  const cols = keys.filter((k) => rows[0]?.[k] !== undefined);
  return (
    <section className={card}>
      <h2 className="mb-3 font-bold">{title}</h2>
      {!rows.length ? (
        <p>No matching records.</p>
      ) : (
        <div className="max-h-96 overflow-auto">
          <table className="w-full whitespace-nowrap text-left text-sm tabular-nums">
            <thead className="sticky top-0 bg-canvas">
              <tr>
                {[
                  ...(details ? prefix : ["Group"]),
                  ...cols.map((k) => labels[k]),
                ].map((k) => (
                  <th key={k} className="p-3">
                    {k}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t">
                  {(details ? info(r) : [r.label || r.id]).map((n, j) => (
                    <td key={j} className="p-3">
                      {n}
                    </td>
                  ))}
                  {cols.map((k) => (
                    <td key={k} className="p-3">
                      {format(r, k)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
function Trend({
  rows,
  period,
  totals,
}: {
  rows: Data["trend"];
  period: Period;
  totals: Metrics;
}) {
  const [key, pick] = useState<"gross" | "revenue">("revenue");
  const past = priorRange(period);
  const [group, groupBySource] = useState(false);
  const colors: Record<string, string> = {
    agent: "bg-brand-600",
    direct: "bg-brand-800",
    franchise: "bg-brand-400",
    unassigned: "bg-copy-400",
  };
  const dated = rows
    .filter(
      (r) =>
        (!period.from || r.date >= period.from) &&
        (!period.to || r.date <= period.to),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const first = period.from || dated[0]?.date || "",
    last = period.to || dated.at(-1)?.date || "";
  const size = Date.parse(last) - Date.parse(first) > 45 * 86400000 ? 7 : 10;
  const bins = new Map<string, number | null>();
  for (const r of dated) {
    const d = r.date.slice(0, size) + (group ? " · " + r.source : "");
    const value = r[key];
    const n = bins.get(d);
    bins.set(d, n === null || value == null ? null : (n ?? 0) + value);
  }
  const max = Math.max(
    1,
    ...Array.from(bins.values(), (n) => Math.abs(n ?? 0)),
  );
  const previous = rows.filter(
    (r) => past && r.date >= past.from && r.date <= past.to,
  );
  const prior = previous.some((r) => r[key] == null)
    ? null
    : previous.reduce((n, r) => n + (r[key] ?? 0), 0);
  const current = totals[key];
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">
          {labels[key]} · {size === 7 ? "Monthly" : "Daily"} sales
        </h2>
        <label className="text-sm">
          <input
            type="checkbox"
            checked={group}
            onChange={(e) => groupBySource(e.target.checked)}
          />{" "}
          Group by sales source
        </label>
        {totals.gross !== undefined && (
          <select
            aria-label="Chart metric"
            className={field}
            value={key}
            onChange={(e) =>
              pick(e.target.value === "gross" ? "gross" : "revenue")
            }
          >
            <option value="revenue">Net revenue</option>
            <option value="gross">Gross profit</option>
          </select>
        )}
      </div>
      {past && (
        <p className="my-3 text-sm">
          Previous period · {past.from} – {past.to} ·{" "}
          {prior === null ? "Incomplete" : cash(prior)}{" "}
          {current != null && prior != null && (
            <>
              {" "}
              · Change {cash(current - prior)}{" "}
              {prior > 0 &&
                " (" + (((current - prior) * 100) / prior).toFixed(1) + "%)"}
            </>
          )}
        </p>
      )}
      <div className="mt-3 max-h-72 space-y-2 overflow-auto">
        {!bins.size && <p>No sales in this period.</p>}
        {Array.from(bins, ([d, n]) => (
          <div key={d} className="flex items-center gap-3 text-xs tabular-nums">
            <span>{d}</span>
            <div className="flex-1 rounded bg-canvas">
              <div
                className={
                  "h-4 rounded " +
                  (n != null && n < 0
                    ? "bg-destructive"
                    : (colors[d.split(" · ")[1] ?? ""] ?? "bg-primary"))
                }
                style={{ width: (Math.abs(n ?? 0) * 100) / max + "%" }}
              />
            </div>
            <span className="min-w-24 text-right">
              {n === null ? "Incomplete" : cash(n)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
const empty = { source: "", partner: "", driver: "", status: "", service: "" };
export function Business() {
  const scope = useScope(),
    { user } = useAuth();
  const [period, change] = useState(() => rangeFor("all"));
  const [filters, set] = useState(empty),
    [page, go] = useState(1),
    [error, fail] = useState("");
  const service = scope.code || filters.service;
  const params = new URLSearchParams({
    ...filters,
    service,
    from: period.from,
    to: period.to,
    page: String(page),
  });
  const endpoint = "/api/admin/business";
  const query = useQuery({
    queryKey: [
      "business",
      user?.id,
      user?.reviewPermissions,
      params.toString(),
    ],
    queryFn: () => apiRequest<Data>(endpoint + "?" + params),
    gcTime: 0,
    retry: false,
  });
  const d = query.data;
  function select(k: keyof typeof empty, label: string, options: Person[]) {
    return (
      <select
        className={field}
        aria-label={label}
        value={filters[k]}
        onChange={(e) => {
          set({ ...(k === "service" ? empty : filters), [k]: e.target.value });
          go(1);
        }}
      >
        <option value="">{label}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    );
  }
  async function download() {
    fail("");
    try {
      const result = await apiRequest<Data>(endpoint + "/export?" + params);
      const cols = keys.filter((k) => result.totals?.[k] !== undefined);
      const csv = [
        [...prefix, ...cols.map((k) => labels[k])],
        ...result.transactions.map((r) => [
          ...info(r),
          ...cols.map((k) => format(r, k, true)),
        ]),
      ]
        .map((row) => row.map(cell).join(","))
        .join("\r\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
      );
      link.download =
        "wahano-" + (service || "all") + "-" + (period.from || "all") + ".csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      fail("Export failed. Check your permissions and retry.");
    }
  }
  return (
    <div className="min-w-0 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Business overview</h1>
        <PeriodPicker
          value={period}
          onChange={(v) => {
            change(v);
            go(1);
          }}
        />
        <Button variant="outline" onClick={() => void query.refetch()}>
          Refresh
        </Button>
      </header>
      {user?.role === "sub_admin" &&
        select(
          "service",
          "All Services",
          (d?.services ?? []).map((s) => ({ id: s.code, name: s.name })),
        )}
      {query.isPending ? (
        <p>Loading business data…</p>
      ) : query.error ? (
        <p role="alert">
          {query.error.message}{" "}
          <button
            className="underline"
            onClick={() => {
              change(rangeFor("all"));
              set(empty);
              go(1);
            }}
          >
            Clear filters
          </button>
        </p>
      ) : (
        d && (
          <>
            {d.totals && (
              <>
                <section className={card}>
                  <h2 className="font-bold">Sales filters</h2>
                  <div className="my-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-5">
                    {select(
                      "source",
                      "All sales sources",
                      ["direct", "agent", "franchise", "unassigned"].map(
                        (id) => ({ id, name: id }),
                      ),
                    )}
                    {select("partner", "All agents & franchises", d.partners)}
                    {select("driver", "All drivers", d.drivers)}
                    {select(
                      "status",
                      "All payment statuses",
                      Object.keys(d.states).map((id) => ({ id, name: id })),
                    )}
                    <Button
                      variant="outline"
                      onClick={() => {
                        set({ ...empty, service: filters.service });
                        go(1);
                      }}
                    >
                      Clear sales filters
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    IST · Verified collections use payment date. Other attempts
                    use creation date. Orders include zero-payable plans. Custom
                    requests count only towards collections.
                  </p>
                </section>
                <Cards
                  title="Sales & finance"
                  stats={Object.fromEntries(
                    keys
                      .filter((k) => d.totals?.[k] !== undefined)
                      .map((k) => [labels[k], format(d.totals!, k)]),
                  )}
                />
                <p className="text-sm">
                  Net revenue excludes GST and deducts coupons and wallet
                  discounts once.{" "}
                  {d.totals.gross !== undefined &&
                    "Estimated gross profit deducts procurement and commission. Gateway fees and other expenses unavailable. Missing costs make profit incomplete."}
                </p>
                <Trend rows={d.trend} period={period} totals={d.totals} />
                <Breakdown title="Business by service" rows={d.byService} />
                <Breakdown title="Sales by source" rows={d.bySource} />
                <Breakdown
                  title="Agents & franchises"
                  rows={d.byPartner.map((r) => ({
                    ...r,
                    label: d.partners.find((p) => p.id === r.id)?.name ?? r.id,
                  }))}
                />
                <Cards title="Payment attempts" stats={d.states} />
                <Breakdown
                  title={"Transactions · " + d.count}
                  rows={d.transactions}
                  details
                />
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => go(page - 1)}
                  >
                    Previous
                  </Button>
                  {page} / {Math.max(1, Math.ceil(d.count / 25))}
                  <Button
                    variant="outline"
                    disabled={page * 25 >= d.count}
                    onClick={() => go(page + 1)}
                  >
                    Next
                  </Button>
                  {(user?.role === "admin" ||
                    user?.reviewPermissions?.includes("export")) && (
                    <Button onClick={() => void download()}>
                      Export transactions CSV
                    </Button>
                  )}
                  {error}
                </div>
                <Cards
                  title="Wallet coins · service & period only"
                  stats={{
                    Issued: d.coins.issued,
                    Redeemed: d.coins.redeemed,
                    "Outstanding now": d.coins.outstanding,
                  }}
                />
              </>
            )}
            <Cards
              title="Activity · service & period only"
              stats={d.activity}
            />
            <Cards
              title="Current snapshot · independent of dates and sales filters"
              stats={d.operations}
            />
          </>
        )
      )}
    </div>
  );
}
