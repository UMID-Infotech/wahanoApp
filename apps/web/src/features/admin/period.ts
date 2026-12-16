// Calendar days in India, independent of the browser's local timezone.
export const dayIST = (time: string | number) =>
  new Date(new Date(time).getTime() + 19800000).toISOString().slice(0, 10);
export type Period = { mode: string; from: string; to: string };
export const periods = {
  all: "All time",
  today: "Today",
  yesterday: "Yesterday",
  thisWeek: "This week",
  week: "Last 7 days",
  thirty: "Last 30 days",
  month: "This month",
  year: "This year",
  previous: "Last month",
  custom: "Custom dates",
};
export function rangeFor(mode: string, now = Date.now()): Period {
  const today = dayIST(now),
    yesterday = dayIST(now - 86400000);
  const first = today.slice(0, 8) + "01";
  const endPrevious = dayIST(Date.parse(first) - 86400000);
  switch (mode) {
    case "today":
      return { mode, from: today, to: today };
    case "yesterday":
      return { mode, from: yesterday, to: yesterday };
    case "thisWeek":
      return {
        mode,
        from: dayIST(
          Date.parse(today) -
            ((new Date(today).getUTCDay() + 6) % 7) * 86400000,
        ),
        to: today,
      };
    case "week":
    case "thirty":
      return {
        mode,
        from: dayIST(now - (mode === "week" ? 6 : 29) * 86400000),
        to: today,
      };
    case "year":
      return { mode, from: today.slice(0, 4) + "-01-01", to: today };
    case "previous":
      return { mode, from: endPrevious.slice(0, 8) + "01", to: endPrevious };
    case "month":
    case "custom":
      return { mode, from: first, to: today };
    default:
      return { mode: "all", from: "", to: "" };
  }
}
export function includesDay(time: string, { from, to }: Period) {
  const day = dayIST(time);
  return (!from || day >= from) && (!to || day <= to);
}
export function salesSeries(
  rows: { createdAt: string; totalAmount: number }[],
  period: Period,
) {
  if (!rows.length) return [];
  const dates = rows.map((r) => dayIST(r.createdAt)).sort();
  const first = period.from || dates[0]!,
    last = period.to || dates[dates.length - 1]!;
  const monthly = Date.parse(last) - Date.parse(first) > 45 * 86400000;
  const key = (iso: string) => iso.slice(0, monthly ? 7 : 10);
  const totals = new Map<string, number>();
  for (const row of rows) {
    const k = key(dayIST(row.createdAt));
    totals.set(k, (totals.get(k) ?? 0) + Math.round(row.totalAmount * 100));
  }
  const series = [];
  const date = new Date(first);
  if (monthly) date.setUTCDate(1);
  while (date.getTime() <= Date.parse(last)) {
    const k = key(date.toISOString());
    series.push({
      label: date.toLocaleDateString("en-IN", {
        month: "short",
        ...(monthly ? { year: "2-digit" } : { day: "numeric" }),
        timeZone: "UTC",
      }),
      amount: (totals.get(k) ?? 0) / 100,
    });
    if (monthly) date.setUTCMonth(date.getUTCMonth() + 1);
    else date.setUTCDate(date.getUTCDate() + 1);
  }
  return series;
}
