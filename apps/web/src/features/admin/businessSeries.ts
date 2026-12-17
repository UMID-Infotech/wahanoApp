import type { Period } from "./period";
import { priorRange } from "./revenue";
type Point = {
  date: string;
  source: string;
  revenue?: number | null;
  gross?: number | null;
  commission?: number | null;
};
export function series(
  rows: Point[],
  period: Period,
  metric: "revenue" | "gross" | "commission",
) {
  const past = priorRange(period);
  const active = rows
    .filter(
      (r) =>
        (!period.from || r.date >= period.from) &&
        (!period.to || r.date <= period.to),
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  const previous = rows.filter(
    (r) => past && r.date >= past.from && r.date <= past.to,
  );
  const prior =
    !past || previous.some((r) => r[metric] == null)
      ? null
      : previous.reduce((a, r) => a + (r[metric] ?? 0), 0);
  const from = period.from || active[0]?.date || "",
    to = period.to || active.at(-1)?.date || "";
  const monthly =
    period.mode === "year" || Date.parse(to) - Date.parse(from) > 45 * 86400000;
  const size = monthly ? 7 : 10;
  const groups = new Map<string, Map<string, number | null>>();
  const cursor = new Date(from);
  if (monthly) cursor.setUTCDate(1);
  while (active.length && +cursor <= Date.parse(to) && groups.size < 120) {
    groups.set(cursor.toISOString().slice(0, size), new Map());
    if (monthly) cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    else cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  for (const r of active) {
    const key = r.date.slice(0, size);
    const bucket = groups.get(key) ?? new Map<string, number | null>();
    for (const source of ["total", r.source]) {
      const n = bucket.get(source);
      bucket.set(
        source,
        n === null || r[metric] == null ? null : (n ?? 0) + r[metric],
      );
    }
    groups.set(key, bucket);
  }
  const points = Array.from(groups, ([date, values]) => ({
    date,
    values,
    label: new Date(date).toLocaleDateString("en-IN", {
      timeZone: "UTC",
      month: "short",
      ...(!monthly ? { day: "numeric" } : {}),
      ...(from.slice(0, 4) !== to.slice(0, 4) ? { year: "2-digit" } : {}),
    }),
  }));
  return { prior, points, monthly };
}
