import { CostCorrections } from "./CostCorrections";
import { createPortal } from "react-dom";
import {
  Database,
  Layers,
  Percent,
  Car,
  Users,
  Store,
  ClipboardList,
  ChartColumn,
  ChevronDown,
  ChevronRight,
  House,
  Handshake,
  Star,
  Settings,
  ShieldCheck,
  Mail,
  MessageSquareText,
  CalendarDays,
  SlidersHorizontal,
  RefreshCw,
} from "lucide-react";
import { series } from "../businessSeries";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/shared/context/AuthContext";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { useScope } from "../scope";
import { rangeFor, type Period } from "../period";

import { cell, money, date } from "../purchases";
import { PeriodPicker } from "./PeriodPicker";

const card = "min-w-0 rounded-2xl border bg-surface p-4 shadow-sm sm:p-5";
const field = "min-w-0 max-w-full rounded-lg border bg-surface p-2 text-sm";
const labels = {
  orders: "Orders",
  customers: "Unique buyers",
  collection: "Collected",
  custom: "Of which requests",
  revenue: "Total revenue",
  discount: "Coupons",
  wallet: "Wallet discount",
  tax: "Recorded GST",
  spread: "Margin incl. GST",
  estimatedTax: "Estimated GST on margin",
  afterCommission: "Profit after commission",
  commission: "Commission",
  paid: "Paid commission",
  pending: "Outstanding commission",
  cost: "Procurement",
  gross: "Gross profit",
  margin: "Margin",
  missing: "Missing costs",
  unresolved: "Unresolved commissions",
  knownCommission: "Known commission subtotal",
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
  if (k === "unresolved") return String(n ?? 0);
  if (
    m.unresolved &&
    (k === "commission" || k === "pending" || k === "afterCommission")
  )
    return raw ? "" : k === "commission" ? "Not available" : "Pending";
  if (
    m.missing &&
    [
      "cost",
      "spread",
      "estimatedTax",
      "afterCommission",
      "gross",
      "margin",
    ].includes(k)
  )
    return raw ? "" : k === "cost" ? "Cost pending" : "Calculation pending";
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
const sources = [
  ["direct", "Direct", "bg-brand-900"],
  ["agent", "Agent", "bg-brand-600"],
  ["franchise", "Franchise", "bg-brand-300"],
  ["unassigned", "Unassigned", "bg-copy-400"],
] as const;
function Trend({
  rows,
  period,
  profit,
}: {
  rows: Data["trend"];
  period: Period;
  profit: boolean;
}) {
  const [gross, set] = useState(false);
  const key = gross && profit ? "gross" : "revenue";
  const { points, monthly } = series(rows, period, key);
  const visible = sources.filter(
    ([id]) => id !== "unassigned" || points.some((p) => p.values.has(id)),
  );
  const nums = points.flatMap((p) =>
    visible.map(([id]) => p.values.get(id) ?? 0),
  );
  const high = Math.max(1, ...nums),
    low = Math.min(0, ...nums);
  const pos = (n: number) => (100 * (n - low)) / (high - low);
  const [hover, show] = useState("");
  const selected = points.find((p) => p.date === hover);
  return (
    <section className={card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-bold">
          <ChartColumn size={18} />
          {gross ? "Gross profit" : "Revenue"} by source
        </h2>
        {profit && (
          <select
            className="rounded-md border bg-surface p-1 text-xs"
            aria-label="Chart metric"
            value={key}
            onChange={(e) => set(e.target.value === "gross")}
          >
            <option value="revenue">Total revenue</option>
            <option value="gross">Gross profit</option>
          </select>
        )}
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-copy-600">
        {monthly ? "Monthly" : "Daily"} · IST{" "}
        {visible.map(([id, label, color]) => (
          <span key={id}>
            <i className={"mr-1 inline-block size-2 rounded-sm " + color} />
            {label}
          </span>
        ))}
      </div>
      {!points.length ? (
        <p className="py-14 text-center text-sm text-copy-500">
          No sales for these filters.
        </p>
      ) : (
        <>
          <div className="relative mt-6 mb-7 h-48 text-[10px] text-copy-500">
            {[0, 0.25, 0.5, 0.75, 1].map((step) => (
              <div
                key={step}
                className="absolute right-0 left-0 flex translate-y-1/2 items-center"
                style={{ bottom: step * 100 + "%" }}
              >
                <span className="w-14">
                  ₹
                  {((low + (high - low) * step) / 100)
                    .toLocaleString("en-IN", {
                      notation: "compact",
                      maximumFractionDigits: 1,
                    })
                    .replace("T", "K")}
                </span>
                <div className="flex-1 border-t" />
              </div>
            ))}
            <div
              className="absolute inset-y-0 right-0 left-14 flex gap-px sm:gap-1"
              onMouseLeave={() => show("")}
            >
              {points.map(({ date, values, label }, i) => (
                <button
                  type="button"
                  key={date}
                  className="relative flex min-w-0 flex-1 justify-center gap-px hover:bg-brand-100/50"
                  onMouseEnter={() => show(date)}
                  onFocus={() => show(date)}
                  onBlur={() => show("")}
                  onClick={() => show(date)}
                  aria-label={[
                    date,
                    ...visible.map(
                      ([id, name]) => name + " " + value(values, id),
                    ),
                  ].join(", ")}
                >
                  {visible.map(([id, , color]) => {
                    const n = values.get(id) ?? 0;
                    return (
                      <span
                        key={id}
                        className="relative h-full min-w-0 max-w-4 flex-1"
                      >
                        <i
                          className={"absolute inset-x-0 rounded-t-sm " + color}
                          style={{
                            bottom: pos(Math.min(n, 0)) + "%",
                            height: Math.abs(pos(n) - pos(0)) + "%",
                          }}
                        />
                      </span>
                    );
                  })}
                  {i % Math.ceil(points.length / 6) === 0 && (
                    <span className="absolute top-full mt-2 whitespace-nowrap">
                      {label}
                    </span>
                  )}
                </button>
              ))}
            </div>
            {selected && (
              <div className="pointer-events-none absolute top-0 right-0 z-10 rounded-lg bg-ink p-3 text-xs text-primary-foreground shadow-lg">
                {selected.date}
                {visible.map(([id, name]) => (
                  <div key={id}>
                    {name} · {value(selected.values, id)}
                  </div>
                ))}
              </div>
            )}
          </div>
          {points.some((p) => p.values.get("total") === null) && (
            <p className="text-xs text-warning-800">
              Missing costs · incomplete bars omitted.
            </p>
          )}
        </>
      )}
    </section>
  );
}
function value(values: Map<string, number | null>, id: string) {
  return values.get(id) === null
    ? "Calculation pending"
    : cash(values.get(id) ?? 0);
}
function Highlights({ data, period }: { data: Data; period: Period }) {
  const m = data.totals!;
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {(["revenue", "commission", "gross"] as const).map((k) => {
        if (m[k] === undefined) return null;
        const main = k === "revenue",
          Icon = main ? Database : k === "commission" ? Percent : Layers;
        const { prior, points } = series(data.trend, period, k);
        const nums = points.map((p) => p.values.get("total") ?? 0);
        const min = Math.min(...nums),
          max = Math.max(...nums);
        const current = m[k],
          delta =
            current != null && prior != null && prior > 0
              ? ((current - prior) * 100) / prior
              : null;
        return (
          <section
            key={k}
            className={
              "relative min-w-0 overflow-hidden rounded-2xl border p-5 shadow-sm " +
              (main
                ? "bg-linear-to-tr from-brand-900 via-brand-700 to-info-600 text-primary-foreground sm:col-span-2"
                : "bg-surface") +
              (m.gross === undefined ? " xl:col-span-2" : "")
            }
          >
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Icon size={18} />
              {labels[k]}
            </h2>
            <div
              className={
                "my-2 font-bold tracking-tight " +
                (main ? "text-3xl sm:text-4xl" : "text-2xl")
              }
            >
              {format(m, k)}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {k === "gross" && current != null && (
                <span className="rounded bg-success-50 px-2 py-1 text-success-700">
                  {format(m, "margin")} margin
                </span>
              )}
              {delta != null ? (
                <>
                  <span
                    className={
                      "rounded px-1.5 py-1 font-bold " +
                      (main
                        ? "bg-surface/20"
                        : delta < 0
                          ? "bg-danger-50 text-danger-700"
                          : "bg-success-50 text-success-700")
                    }
                  >
                    {delta > 0 ? "+" : ""}
                    {delta.toFixed(1)}%
                  </span>{" "}
                  vs previous period
                </>
              ) : (
                <span>
                  {k === "gross" && m.missing
                    ? m.missing + " orders missing cost"
                    : period.mode === "all"
                      ? "All time"
                      : "Selected period"}
                </span>
              )}
            </div>
            {main && nums.length > 1 && (
              <svg
                aria-hidden="true"
                viewBox="0 0 160 64"
                className="absolute right-5 bottom-6 hidden w-[26%] md:block"
              >
                <polyline
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  points={nums
                    .map((v, i) =>
                      [
                        (i * 160) / (nums.length - 1),
                        59 - ((v - min) * 54) / (max - min || 1),
                      ].join(","),
                    )
                    .join(" ")}
                />
              </svg>
            )}
          </section>
        );
      })}
    </div>
  );
}
function People({ d }: { d: Data }) {
  const items = [
    ["Drivers", d.operations["Drivers"], Car, "bg-brand-100 text-primary"],
    [
      "Agents",
      d.operations["Agents"] ?? d.byPartner.filter((p) => p.orders).length,
      Users,
      "bg-success-50 text-success-700",
    ],
    [
      "Franchises",
      d.operations["Franchises"],
      Store,
      "bg-review-50 text-review-600",
    ],
    [
      "Orders",
      d.totals?.orders,
      ClipboardList,
      "bg-warning-50 text-warning-800",
    ],
  ] as const;
  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {items.map(([name, n, Icon, color]) => {
        const scoped = d.operations["Agents"] === undefined;
        const label =
          scoped && name === "Agents"
            ? "Selling partners"
            : scoped && name === "Franchises"
              ? "Unique buyers"
              : name;
        return (
          <div
            key={name}
            className="flex min-w-0 flex-wrap items-center gap-3 rounded-xl border bg-surface p-3 shadow-sm"
          >
            <span className={"rounded-xl p-2.5 " + color}>
              <Icon size={21} />
            </span>
            <div>
              <p className="text-xs font-medium text-copy-600">{label}</p>
              <strong className="text-2xl">
                {label === "Unique buyers"
                  ? d.totals?.customers
                  : label === "Selling partners"
                    ? d.operations["Selling partners"]
                    : n}
              </strong>
            </div>
          </div>
        );
      })}
    </div>
  );
}
function Ranking({ d, open }: { d: Data; open: () => void }) {
  const total = d.totals?.revenue ?? 0;
  const top = d.byPartner.filter((r) => r.orders).slice(0, 5);
  return (
    <section className={card}>
      <div className="flex justify-between">
        <h2 className="flex items-center gap-2 font-bold">
          <Users size={18} />
          Top 5 partners
        </h2>
        <button className="text-xs font-semibold text-primary" onClick={open}>
          View all
        </button>
      </div>
      <p className="my-2 text-xs text-copy-500">
        Partner sales · share of total revenue
      </p>
      {!top.length && (
        <p className="py-10 text-center text-sm">No partner sales.</p>
      )}
      {top.map((r, i) => {
        const name = d.partners.find((p) => p.id === r.id)?.name ?? r.id;
        const share = total ? ((r.revenue ?? 0) * 100) / total : 0;
        return (
          <div
            key={r.id}
            className="flex items-center gap-2 border-t py-2.5 text-xs"
          >
            <span className="text-copy-500">{i + 1}</span>
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-primary">
              {name
                .split(" ")
                .slice(0, 2)
                .map((s) => s[0])
                .join("")}
            </span>
            <strong className="flex-1 truncate" title={name}>
              {name}
            </strong>
            <span>{format(r, "revenue")}</span>
            <span className="hidden h-1.5 w-[15%] rounded bg-brand-100 sm:block">
              <i
                className="block h-full rounded bg-primary"
                style={{ width: Math.min(100, share) + "%" }}
              />
            </span>
            <span className="w-11 text-right">{share.toFixed(1)}%</span>
          </div>
        );
      })}
    </section>
  );
}
function Breakdown({
  title,
  rows,
  details = false,
  recent = false,
  open,
}: {
  title: string;
  rows: Entry[];
  details?: boolean;
  recent?: boolean;
  open?: () => void;
}) {
  return (
    <section className={card}>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold">{title}</h2>
        {open && (
          <button onClick={open} className="text-xs font-semibold text-primary">
            View all
          </button>
        )}
      </div>
      {!rows.length && (
        <p className="text-sm text-copy-500">No matching records.</p>
      )}
      <div className="max-h-[36rem] overflow-y-auto">
        {rows.map((r, i) => (
          <details key={i} className="border-t text-xs">
            <summary className="flex cursor-pointer items-center gap-2 py-2.5 hover:bg-canvas">
              <span className="min-w-0 flex-1 truncate font-semibold">
                {details ? r.driver || r.id : r.label || r.id}
                {details && (
                  <small className="block truncate text-copy-500">
                    {date(r.date)}
                  </small>
                )}
                {details && (
                  <small className="block truncate text-copy-600 sm:hidden">
                    {r.service}
                  </small>
                )}
              </span>
              {details ? (
                <span className="hidden min-w-0 flex-1 truncate sm:block">
                  {r.service}
                </span>
              ) : (
                <span>{r.orders} orders</span>
              )}
              <strong>
                {details ? format(r, "collection") : format(r, "revenue")}
              </strong>
              {details && (
                <span
                  className={
                    "rounded-full px-2 py-1 capitalize " +
                    (["successful", "free"].includes(r.status ?? "")
                      ? "bg-success-50 text-success-700"
                      : r.status === "pending"
                        ? "bg-warning-50 text-warning-800"
                        : "bg-danger-50 text-danger-700")
                  }
                >
                  {r.status}
                </span>
              )}
              <ChevronDown size={14} />
            </summary>
            <dl
              className={
                "grid grid-cols-2 gap-3 rounded-lg bg-canvas p-3 " +
                (recent ? "" : "lg:grid-cols-4")
              }
            >
              {details &&
                info(r).map((n, j) => (
                  <div key={j}>
                    <dt className="text-copy-500">{prefix[j]}</dt>
                    <dd className="break-all">{n}</dd>
                  </div>
                ))}
              {keys
                .filter(
                  (k) =>
                    r[k] !== undefined &&
                    (r.unresolved ||
                      (k !== "knownCommission" && k !== "unresolved")),
                )
                .map((k) => (
                  <div key={k}>
                    <dt className="text-copy-500">{labels[k]}</dt>
                    <dd>{format(r, k)}</dd>
                  </div>
                ))}
            </dl>
          </details>
        ))}
      </div>
    </section>
  );
}
const tabs = {
  Overview: House,
  Sales: ChartColumn,
  Finance: Database,
  Partners: Handshake,
  Reviews: Star,
  Operations: Settings,
};
type Tab = keyof typeof tabs;
const reviewNames = [
  "Active subscriptions",
  "Expired subscriptions",
  "Review renewals · 30 days",
  "Trial drivers",
  "Trials exhausted",
  "Rides",
  "Completed rides",
  "Reviews",
  "Pending reviews",
  "Flagged reviews",
  "Verified rating",
];
function subset(stats: Stats, review: boolean) {
  return Object.fromEntries(
    Object.entries(stats).filter(([k]) => reviewNames.includes(k) === review),
  );
}
function Tasks({ d, open }: { d: Data; open: () => void }) {
  const ops = d.operations;
  const tasks = [
    ["Pending verifications", ops["Pending profiles"], ShieldCheck],
    ["New enquiries", d.activity["New enquiries"], Mail],
    ["Open complaints", d.activity["Open"], MessageSquareText],
    [
      "Upcoming renewals (30 days)",
      Object.entries(ops)
        .filter(([k]) => k.includes("renewals"))
        .reduce((a, [, v]) => a + Number(v), 0),
      CalendarDays,
    ],
  ] as const;
  return (
    <section className={card}>
      <h2 className="mb-3 flex items-center gap-2 font-bold">
        <Layers size={18} />
        Operations
      </h2>
      {tasks.map(
        ([label, n, Icon]) =>
          n !== undefined && (
            <button
              key={label}
              onClick={open}
              className="mb-2 flex w-full items-center gap-2 rounded-lg border p-3 text-left text-sm hover:bg-brand-50"
            >
              <Icon size={16} className="text-primary" />
              <span className="flex-1">{label}</span>
              <strong>{n}</strong>
              <ChevronRight size={15} />
            </button>
          ),
      )}
    </section>
  );
}
const empty = { source: "", partner: "", driver: "", status: "", service: "" };
export function Business({ extra }: { extra?: React.ReactNode } = {}) {
  const [tab, switchTab] = useState<Tab>("Overview"),
    [expanded, expand] = useState(false);
  function visit(next: Tab) {
    switchTab(next);
    go(1);
    window.scrollTo({ top: 0 });
  }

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
  const sales =
    tab === "Overview" ||
    tab === "Sales" ||
    tab === "Finance" ||
    tab === "Partners";
  const count = Object.entries(filters).filter(
    ([k, v]) => k !== "service" && v,
  ).length;
  const visible = (Object.keys(tabs) as Tab[]).filter(
    (k) =>
      k === "Operations" ||
      k === "Overview" ||
      (k === "Reviews"
        ? service === "" || service === "REVIEW_RATING"
        : user?.role === "admin" ||
          user?.reviewPermissions?.includes("finance")),
  );

  function select(k: keyof typeof empty, label: string, options: Person[]) {
    return (
      <select
        className={field}
        aria-label={label}
        value={filters[k]}
        onChange={(e) => {
          if (k === "service") switchTab("Overview");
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
  const navigation = (header: boolean) => (
    <nav
      aria-label="Business reports"
      className={
        header
          ? "mx-2 flex gap-1"
          : "flex flex-wrap gap-1 rounded-xl border bg-surface p-1.5 shadow-sm"
      }
    >
      {visible.map((k) => {
        const Icon = tabs[k];
        return (
          <button
            key={k}
            aria-pressed={tab === k}
            className={
              "flex flex-auto items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold " +
              (tab === k ? "bg-brand-100 text-primary" : "hover:bg-canvas")
            }
            onClick={() => visit(k)}
          >
            <Icon className={header ? "hidden 2xl:block" : ""} size={17} />
            {k}
          </button>
        );
      })}
    </nav>
  );
  return (
    <div className="min-w-0 space-y-4">
      {scope.reportHeader && createPortal(navigation(true), scope.reportHeader)}
      <div className={scope.reportHeader ? "xl:hidden" : ""}>
        {navigation(false)}
      </div>
      <header className="flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {tab === "Overview" ? "Business overview" : tab}
          </h1>
          <p className="text-xs text-copy-500">
            {scope.shared
              ? scope.name
              : d?.services.find((s) => s.code === service)?.name ||
                "All Services"}{" "}
            ·{" "}
            {sales
              ? "Performance and business insights"
              : "Activity and current status"}
          </p>
        </div>
        <PeriodPicker
          value={period}
          onChange={(v) => {
            change(v);
            go(1);
          }}
        />
        {d?.totals && sales && (
          <Button
            variant="outline"
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            <SlidersHorizontal />
            Filters {count || ""}
          </Button>
        )}
        <Button
          aria-label="Refresh"
          variant="outline"
          onClick={() => void query.refetch()}
        >
          <RefreshCw className={query.isFetching ? "animate-spin" : ""} />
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
                {expanded && sales && (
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
                      IST · Verified collections use payment date. Other
                      attempts use creation date. Orders include zero-payable
                      plans. Successful payment requests count towards orders
                      and revenue.
                    </p>
                  </section>
                )}
                {!!d.totals?.unresolved && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 text-sm">
                    <p role="status">
                      Unresolved commissions: {d.totals.unresolved}. Known
                      commission subtotal: {format(d.totals, "knownCommission")}
                      . Collections include these payments. Outstanding
                      commission and profit after commission are pending.
                    </p>
                    {user?.role === "admin" && (
                      <CostCorrections
                        key={"referrals" + params.toString()}
                        params={params.toString()}
                        commission
                        finance={tab === "Finance"}
                        orders={d.totals.orders ?? 0}
                        missing={d.totals.unresolved}
                        cost={d.totals.knownCommission ?? 0}
                      />
                    )}
                  </div>
                )}
                {user?.role === "admin" &&
                  tab === "Finance" &&
                  d.totals &&
                  !d.totals.unresolved && (
                    <CostCorrections
                      key={"history" + params.toString()}
                      params={params.toString()}
                      commission
                      finance
                      orders={d.totals.orders ?? 0}
                      missing={0}
                      cost={d.totals.knownCommission ?? 0}
                    />
                  )}
                {user?.role === "admin" &&
                  d.totals &&
                  (tab === "Overview" || tab === "Finance") && (
                    <CostCorrections
                      key={params.toString()}
                      params={params.toString()}
                      finance={tab === "Finance"}
                      orders={d.totals.orders ?? 0}
                      missing={d.totals.missing ?? 0}
                      cost={d.totals.cost ?? 0}
                    />
                  )}
                {tab === "Overview" && (
                  <>
                    <Highlights data={d} period={period} />
                    {d.totals?.gross !== undefined && (
                      <Cards
                        title="Profit breakdown"
                        stats={Object.fromEntries(
                          (
                            [
                              "cost",
                              "spread",
                              "estimatedTax",
                              "afterCommission",
                            ] as const
                          ).map((k) => [labels[k], format(d.totals!, k)]),
                        )}
                      />
                    )}
                    <People d={d} />
                    <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
                      <Trend
                        rows={d.trend}
                        period={period}
                        profit={d.totals.gross !== undefined}
                      />
                      <Ranking d={d} open={() => visit("Partners")} />
                    </div>
                    <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
                      <Breakdown
                        title="Recent transactions"
                        rows={d.transactions.slice(0, 5)}
                        details
                        recent
                        open={() => visit("Sales")}
                      />
                      <Tasks d={d} open={() => visit("Operations")} />
                    </div>
                  </>
                )}
                {tab === "Finance" && (
                  <>
                    <Cards
                      title="Sales & finance"
                      stats={Object.fromEntries(
                        keys
                          .filter(
                            (k) =>
                              d.totals?.[k] !== undefined &&
                              (d.totals.unresolved ||
                                (k !== "knownCommission" &&
                                  k !== "unresolved")),
                          )
                          .map((k) => [labels[k], format(d.totals!, k)]),
                      )}
                    />
                    <p className="text-sm">
                      Total revenue includes verified payments and custom
                      requests. Discounts are already reflected in receipts.{" "}
                      {d.totals.gross !== undefined &&
                        "Gross profit deducts cost and estimated GST on positive margin. Commission is deducted separately. Estimates exclude gateway fees and other expenses and are not invoice tax. Missing costs keep profit pending."}
                    </p>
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
                {tab === "Partners" && (
                  <Breakdown
                    title="Agents & franchises · total revenue"
                    rows={d.byPartner.map((r) => ({
                      ...r,
                      label:
                        d.partners.find((p) => p.id === r.id)?.name ?? r.id,
                    }))}
                  />
                )}
                {tab === "Sales" && (
                  <>
                    <div className="grid gap-4 lg:grid-cols-2">
                      <Breakdown
                        title="Total revenue by service"
                        rows={d.byService}
                      />
                      <Breakdown
                        title="Total revenue by source"
                        rows={d.bySource}
                      />
                    </div>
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
                  </>
                )}
              </>
            )}
            {tab === "Overview" && !d.totals && (
              <Tasks d={d} open={() => visit("Operations")} />
            )}
            {(tab === "Operations" || tab === "Reviews") && (
              <>
                <Cards
                  title="Activity · selected period"
                  stats={subset(d.activity, tab === "Reviews")}
                />
                <Cards
                  title="Current snapshot · independent of date filters"
                  stats={subset(d.operations, tab === "Reviews")}
                />
                {tab === "Operations" && extra}
              </>
            )}
          </>
        )
      )}
    </div>
  );
}
