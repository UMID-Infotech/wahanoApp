import { getServices, type Service } from "@/shared/api/serviceMaster";
import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  AdminSearch,
  PagedList,
} from "@/features/admin/components/AdminControls";
import { PeriodPicker } from "@/features/admin/components/PeriodPicker";
import { rangeFor, includesDay } from "@/features/admin/period";
import { date, money, cell } from "@/features/admin/purchases";
import { Button } from "@/shared/components/ui/button";
import {
  Table,
  TableHead,
  TableRow,
  TableHeader,
  TableBody,
  TableCell,
} from "@/shared/components/ui/table";
import {
  getCouponUsage,
  type CouponUsageData,
  type CouponUsageDriver,
} from "@/shared/api/driverRegistrationService";

export const Route = createFileRoute("/admin/coupon-usage")({
  validateSearch: (s: Record<string, unknown>): { coupon?: string } =>
    typeof s["coupon"] === "string" ? { coupon: s["coupon"] } : {},
  component: History,
});
const typeName = (r: CouponUsageDriver) =>
  r.role === "on_role_agent"
    ? "Agent"
    : r.role === "off_role_agent"
      ? "Wahano Franchise"
      : r.owner;
const columns = [
  "Date (IST)",
  "Coupon",
  "Category",
  "Partner",
  "Application",
  "Customer",
  "Mobile",
  "Service",
  "Plan",
  "Price",
  "Discount",
  "GST",
  "Paid",
  "Payment",
  "Commission",
];
function values(r: CouponUsageDriver, format = false) {
  const amount = (n: number) => (format ? money(n) : n);
  return [
    date(r.createdAt),
    r.code,
    typeName(r),
    r.partner ?? "—",
    r.applicationNumber,
    r.name,
    r.phone,
    "Safar Suraksha",
    r.planName,
    amount(r.price),
    amount(r.discountAmount),
    amount(r.gst),
    amount(r.totalAmount),
    r.payment,
    amount(r.commission),
  ];
}
function download(rows: CouponUsageDriver[]) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        "\uFEFF" +
          [columns, ...rows.map((r) => values(r))]
            .map((row) => row.map(cell).join(","))
            .join("\r\n"),
      ],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  a.download = "coupon-usage.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function History() {
  const { coupon } = Route.useSearch();
  const [services, setServices] = useState<Service[]>([]);
  const [data, setData] = useState<CouponUsageData>(),
    [error, setError] = useState(""),
    [period, setPeriod] = useState(() => rangeFor("all")),
    [query, setQuery] = useState(""),
    [kind, setKind] = useState(""),
    [payment, setPayment] = useState(""),
    [service, setService] = useState(""),
    [selected, setSelected] = useState(coupon ?? "");
  useEffect(() => {
    getServices(true)
      .then(setServices)
      .catch((e) => setError(e.message));
    getCouponUsage()
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);
  const records = (data?.coupons ?? [])
    .flatMap((c) => c.drivers)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const rows = records.filter(
    (r) =>
      (!selected || r.couponId === selected) &&
      (!service || r.service === service) &&
      (!payment || r.payment === payment) &&
      (!kind || kind === typeName(r)) &&
      includesDay(r.createdAt, period) &&
      [r.name, r.phone, r.partner, r.code, r.applicationNumber, r.planName]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const sum = (key: "totalAmount" | "discountAmount" | "commission") =>
    money(rows.reduce((n, r) => n + Math.round(r[key] * 100), 0) / 100);
  const field =
    "min-w-0 max-w-full rounded-lg border bg-surface h-10 px-2 text-sm";
  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Coupon usage</h1>
        <Button disabled={!rows.length} onClick={() => download(rows)}>
          Export CSV
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Object.entries({
          "Confirmed uses": rows.length,
          "Customer discount": sum("discountAmount"),
          "Total paid": sum("totalAmount"),
          Commission: sum("commission"),
        }).map(([label, n]) => (
          <div key={label} className="rounded-xl border bg-surface p-4">
            <p className="text-sm text-muted-foreground">{label}</p>
            <strong className="break-words text-lg">{n}</strong>
          </div>
        ))}
      </div>
      <section className="space-y-4 rounded-xl border bg-surface p-4">
        <div className="flex flex-wrap gap-2">
          <div className="w-full sm:w-80">
            <AdminSearch
              value={query}
              onChange={setQuery}
              placeholder="Coupon, partner, customer or application"
            />
          </div>
          <PeriodPicker value={period} onChange={setPeriod} />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Coupon code"
            className={field}
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">All coupons</option>
            {data?.coupons.map((c) => (
              <option value={c._id} key={c._id}>
                {c.code}
              </option>
            ))}
          </select>
          <select
            aria-label="Coupon category"
            className={field}
            value={kind}
            onChange={(e) => setKind(e.target.value)}
          >
            <option value="">All categories</option>
            <option>Admin</option>
            <option>Agent</option>
            <option>Wahano Franchise</option>
          </select>
          <select
            aria-label="Payment"
            className={field}
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
          >
            <option value="">All payments</option>
            <option>Paid</option>
            <option>Zero payable</option>
          </select>
          <select
            aria-label="Service"
            className={field}
            value={service}
            onChange={(e) => setService(e.target.value)}
          >
            <option value="">All services</option>
            {services.map((x) => (
              <option key={x._id} value={x.code}>
                {x.name}
              </option>
            ))}
          </select>
          <Button
            variant="ghost"
            onClick={() => {
              setSelected("");
              setKind("");
              setService("");
              setPayment("");
              setQuery("");
              setPeriod(rangeFor("all"));
            }}
          >
            Clear filters
          </Button>
        </div>
        {error ? (
          <p role="alert">{error}</p>
        ) : !data ? (
          <p>Loading usage…</p>
        ) : (
          <PagedList
            key={JSON.stringify([
              period,
              selected,
              kind,
              service,
              payment,
              query,
            ])}
            rows={rows}
            empty="No confirmed uses match these filters."
          >
            {(list) => (
              <Table>
                <TableHeader>
                  <TableRow>
                    {columns.map((c) => (
                      <TableHead key={c}>{c}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.map((r) => (
                    <TableRow key={r.applicationNumber}>
                      {values(r, true).map((v, i) => (
                        <TableCell
                          className="whitespace-nowrap"
                          key={columns[i]}
                        >
                          {v}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </PagedList>
        )}
      </section>
    </div>
  );
}
