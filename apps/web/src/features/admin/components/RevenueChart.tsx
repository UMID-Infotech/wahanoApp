import { Link } from "@tanstack/react-router";
import { ArrowRight, ChartNoAxesColumn, Database, Ticket } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import type { DriverRegistration } from "@/shared/api/driverRegistrationService";
import { revenueData } from "../revenue";
import type { Period } from "../period";
const colors = {
  direct: "bg-brand-800",
  agent: "bg-brand-600",
  franchise: "bg-brand-400",
  unassigned: "bg-copy-400",
};
const money = (p: number) =>
  "₹" + (p / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const date = (s: string) =>
  new Date(s).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
type Data = ReturnType<typeof revenueData>;
function Spark({ series }: { series: Data["series"] }) {
  const peak = Math.max(1, ...series.map((b) => b.total.paise));
  const points = series.map(
    (b, i) =>
      [
        series.length === 1 ? 298 : 2 + (296 * i) / (series.length - 1),
        72 - (64 * b.total.paise) / peak,
      ] as const,
  );
  const [x, y] = points.at(-1)!;
  return (
    <svg
      className="h-20 w-full"
      viewBox="0 0 304 80"
      preserveAspectRatio="none"
      aria-label="Confirmed revenue trend"
      role="img"
    >
      <polygon
        points={`2,80 ${points.join(" ")} 298,80`}
        className="fill-paper/10"
      />
      <polyline
        points={points.join(" ")}
        fill="none"
        className="stroke-paper"
        strokeWidth="2.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx={x}
        cy={y}
        r="4"
        className="fill-brand-600 stroke-paper"
        strokeWidth="2"
      />
    </svg>
  );
}
function Bars({ data }: { data: Data }) {
  const [active, setActive] = useState<number | null>(null);
  const { series, interval } = data;
  const scroller = useRef<HTMLDivElement>(null);
  const lastSale = series.reduce((i, b, j) => (b.total.count ? j : i), -1);
  useEffect(() => {
    const el = scroller.current;
    if (el && lastSale >= 0)
      el.scrollLeft = Math.max(
        0,
        ((lastSale + 0.5) * el.scrollWidth) / series.length -
          el.clientWidth / 2,
      );
  }, [lastSale, series.length]);
  const keys = (Object.keys(colors) as (keyof typeof colors)[]).filter(
    (k) => k !== "unassigned" || data.unknown,
  );
  const max =
    series.reduce(
      (peak, b) => Math.max(peak, ...keys.map((k) => b[k].paise)),
      0,
    ) || 500;
  const unit = 10 ** Math.floor(Math.log10(max / 5));
  const step = Math.max(1, Math.ceil(max / 5 / unit) * unit);
  const top = step * 5;
  const selected = active === null ? undefined : series[active];
  return (
    <div className="min-w-0 rounded-2xl border border-copy-200 bg-surface p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <ChartNoAxesColumn className="size-5" />
            Revenue by source
          </h3>
          <p className="mt-1 text-xs text-copy-500">
            {interval} confirmed revenue · IST
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs">
          {keys.map((k) => (
            <span key={k} className="flex items-center gap-1.5 capitalize">
              <span className={"size-3 rounded-sm " + colors[k]} />
              {k}
            </span>
          ))}
        </div>
      </div>
      <div
        className="relative mt-6 flex gap-2 text-[11px] text-copy-600"
        onMouseLeave={() => setActive(null)}
      >
        <div className="flex h-52 shrink-0 flex-col justify-between text-right leading-none tabular-nums">
          {[5, 4, 3, 2, 1, 0].map((n) => (
            <span key={n} className="flex h-0 items-center justify-end">
              {money(n * step)}
            </span>
          ))}
        </div>
        <div ref={scroller} className="min-w-0 flex-1 overflow-x-auto pb-2">
          <div
            className="relative flex"
            style={{
              minWidth:
                series.length *
                (series.some((b) => b.label.length > 7)
                  ? 74
                  : keys.length === 4
                    ? 54
                    : 40),
            }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 flex h-52 flex-col justify-between">
              {[5, 4, 3, 2, 1, 0].map((n) => (
                <span key={n} className="border-t border-copy-200" />
              ))}
            </div>
            {series.map((b, i) => (
              <button
                key={i}
                type="button"
                className="relative flex min-w-0 flex-1 flex-col items-center hover:bg-brand-100/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setActive(null);
                }}
                aria-label={
                  b.label +
                  " · " +
                  keys
                    .map(
                      (k) =>
                        k + " " + money(b[k].paise) + " (" + b[k].count + ")",
                    )
                    .join(", ")
                }
              >
                <span className="flex h-52 w-4/5 max-w-16 items-end justify-center gap-px">
                  {keys.map((k) => (
                    <span
                      key={k}
                      className={"flex-1 rounded-t-[2px] " + colors[k]}
                      style={{
                        height: b[k].paise
                          ? `max(1px, ${(100 * b[k].paise) / top}%)`
                          : 0,
                      }}
                    />
                  ))}
                </span>
                <span className="mt-2 whitespace-nowrap">{b.label}</span>
              </button>
            ))}
          </div>
        </div>
        {selected && (
          <div className="pointer-events-none absolute -top-3 right-1 z-10 w-52 rounded-xl border bg-surface p-3 text-xs text-ink shadow-lg">
            <strong>
              {selected.label} · {money(selected.total.paise)}
            </strong>
            {keys.map((k) => (
              <div key={k} className="mt-2 flex justify-between capitalize">
                <span>
                  {k} ({selected[k].count})
                </span>
                <b>{money(selected[k].paise)}</b>
              </div>
            ))}
          </div>
        )}
      </div>
      {!data.count && (
        <p className="mt-2 text-sm text-copy-500">
          No confirmed sales in this period.
        </p>
      )}
      <details className="mt-3 text-xs">
        <summary className="cursor-pointer font-medium text-primary">
          View sales figures
        </summary>
        <div className="mt-2 max-h-48 overflow-auto">
          <table className="w-full text-right tabular-nums">
            <thead>
              <tr>
                <th className="text-left">IST</th>
                {keys.map((k) => (
                  <th key={k} className="capitalize">
                    {k}
                  </th>
                ))}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {series.map((b) => (
                <tr key={b.label} className="border-t">
                  <th className="py-2 text-left whitespace-nowrap">
                    {b.label}
                  </th>
                  {keys.map((k) => (
                    <td className="px-1" key={k}>
                      {money(b[k].paise)}
                    </td>
                  ))}
                  <td>{money(b.total.paise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
export function RevenueChart({
  rows,
  period,
}: {
  rows: DriverRegistration[] | null;
  period: Period;
}) {
  if (!rows) return <p role="status">Sales unavailable.</p>;
  const data = revenueData(rows, period);
  const { paise, prior, previous, count, coupons, applications } = data;
  const delta = prior ? ((paise - prior) / prior) * 100 : null;
  return (
    <>
      <div className="rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-5 text-paper shadow-sm sm:p-6">
        <div className="grid items-center gap-4 sm:grid-cols-[1.3fr_1fr]">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-medium">
              <Database className="size-5" />
              Confirmed revenue
            </h3>
            <div className="my-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {money(paise)}
            </div>
            {previous && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <strong className="rounded-md bg-paper/15 px-2 py-1">
                  {delta === null
                    ? "No prior revenue"
                    : (delta > 0 ? "+" : "") + delta.toFixed(1) + "%"}
                </strong>
                vs {date(previous.from)}
                {previous.from !== previous.to && " – " + date(previous.to)}
              </div>
            )}
          </div>
          <div>
            <Spark series={data.series} />
            <div className="mt-2 flex justify-end gap-2 text-xs text-brand-100">
              <span>{count} confirmed</span>·
              <span>
                {applications}{" "}
                {applications === 1 ? "application" : "applications"}
              </span>
            </div>
          </div>
        </div>
        <Link
          className="mt-4 flex items-center gap-2 border-t border-paper/20 pt-3 text-sm hover:underline"
          to="/admin/coupon-usage"
        >
          <Ticket className="size-4" />
          {coupons} {coupons === 1 ? "application" : "applications"} with
          coupons
          <ArrowRight className="ml-auto size-4" />
        </Link>
      </div>
      <Bars data={data} key={period.from + period.to + period.mode} />
    </>
  );
}
