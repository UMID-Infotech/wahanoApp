import { dayIST, rangeFor, type Period } from "./period";
import type { DriverRegistration } from "@/shared/api/driverRegistrationService";
type Sale = Pick<
  DriverRegistration,
  "salesSource" | "createdAt" | "totalAmount" | "status" | "couponCode"
>;
const day = 86400000;
const iso = (n: number) => new Date(n).toISOString().slice(0, 10);
export function priorRange({ mode, from, to }: Period) {
  if (!from || !to) return null;
  const end = Date.parse(from) - day;
  if (mode === "previous")
    return { from: iso(end).slice(0, 8) + "01", to: iso(end) };
  if (mode === "month" || mode === "year") {
    const start =
      iso(end).slice(0, mode === "month" ? 8 : 5) +
      (mode === "month" ? "01" : "01-01");
    const candidate =
      mode === "month"
        ? start.slice(0, 8) + to.slice(8)
        : start.slice(0, 5) + to.slice(5);
    return {
      from: start,
      to: iso(
        Math.min(
          end,
          Date.parse(candidate) -
            (candidate.endsWith("-02-29") &&
            iso(Date.parse(candidate)) !== candidate
              ? day
              : 0),
        ),
      ),
    };
  }
  return { from: iso(end - (Date.parse(to) - Date.parse(from))), to: iso(end) };
}
const empty = () => ({ paise: 0, count: 0 });
const bucket = () => ({
  direct: empty(),
  agent: empty(),
  franchise: empty(),
  unassigned: empty(),
  total: empty(),
});
export function revenueData(rows: Sale[], period: Period) {
  const previous = priorRange(period);
  const dates = rows.map((row) => ({ row, date: dayIST(row.createdAt) }));
  let from = period.from,
    to = period.to;
  if (!from) {
    from = to = rangeFor("today").to;
    for (const { date } of dates) {
      if (date < from) from = date;
      if (date > to) to = date;
    }
  }
  const monthly =
    period.mode === "year" || Date.parse(to) - Date.parse(from) > 45 * day;
  const hourly = from === to && !monthly && period.mode !== "month";
  const totals = new Map<string, ReturnType<typeof bucket>>();
  let paise = 0,
    prior = 0,
    count = 0,
    coupons = 0,
    applications = 0,
    unknown = false;
  for (const { row, date } of dates) {
    const amount = Math.round(row.totalAmount * 100);
    if (date < from || date > to) {
      if (
        previous &&
        date >= previous.from &&
        date <= previous.to &&
        row.status === "confirmed"
      )
        prior += amount;
      continue;
    }
    applications++;
    if (row.couponCode) coupons++;
    if (row.status !== "confirmed") continue;
    count++;
    paise += amount;
    const key = hourly
      ? String(new Date(Date.parse(row.createdAt) + 19800000).getUTCHours())
      : monthly
        ? date.slice(0, 7)
        : date;
    const item = totals.get(key) ?? bucket();
    const source =
      row.salesSource ?? (row.couponCode ? "unassigned" : "direct");
    if (source === "unassigned") unknown = true;
    for (const part of [item.total, item[source]]) {
      part.paise += amount;
      part.count++;
    }
    totals.set(key, item);
  }
  const series = [];
  const cursor = new Date(from);
  if (monthly) cursor.setUTCDate(1);
  if (hourly) {
    for (let h = 0; h < 24; h++)
      series.push({
        label: String(h).padStart(2, "0") + ":00",
        ...(totals.get(String(h)) ?? bucket()),
      });
  } else
    while (cursor.getTime() <= Date.parse(to)) {
      const key = iso(cursor.getTime()).slice(0, monthly ? 7 : 10);
      const label = cursor.toLocaleDateString("en-IN", {
        timeZone: "UTC",
        month: "short",
        ...(!monthly ? { day: "numeric" } : {}),
        ...(from.slice(0, 4) !== to.slice(0, 4) ? { year: "2-digit" } : {}),
      });
      series.push({ label, ...(totals.get(key) ?? bucket()) });
      if (monthly) cursor.setUTCMonth(cursor.getUTCMonth() + 1);
      else cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
  return {
    previous,
    prior,
    paise,
    count,
    coupons,
    applications,
    unknown,
    series,
    interval: hourly ? "Hourly" : monthly ? "Monthly" : "Daily",
  };
}
