import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import {
  PagedList,
  AdminSearch,
} from "@/features/admin/components/AdminControls";
import { PeriodPicker } from "@/features/admin/components/PeriodPicker";
import { PurchaseDetails } from "@/features/admin/components/PurchaseDetails";
import { includesDay, rangeFor } from "@/features/admin/period";
import {
  date,
  money,
  syncLabel,
  download,
  type Report,
  type Purchase,
} from "@/features/admin/purchases";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
export const Route = createFileRoute("/admin/drivers/")({
  component: Purchases,
});
function Status({ value }: { value: string }) {
  const color = ["Paid", "Active", "Registered"].includes(value)
    ? "bg-success-50 text-success-800"
    : ["Failed", "Expired"].includes(value)
      ? "bg-danger-50 text-danger-800"
      : ["Pending", "Awaiting confirmation", "In progress"].includes(value)
        ? "bg-warning-50 text-warning-800"
        : "bg-muted text-muted-foreground";
  return (
    <span
      className={
        "inline-block rounded-md px-2 py-1 text-xs font-medium " + color
      }
    >
      {value}
    </span>
  );
}
const dates = {
  created: "Purchase / attempt date",
  registered: "Customer registration",
  paidAt: "Payment date",
  synced: "Lawyered registration",
  activated: "Activation date",
  expires: "Expiry date",
};
const choices = {
  source: ["Direct", "Agent", "Wahano Franchise", "Unassigned"],
  payment: [
    "Paid",
    "Pending",
    "Failed",
    "Cancelled",
    "Zero payable",
    "Unverified",
  ],
  sync: ["synced", "pending", "failed", "in_progress", "skipped", "Unknown"],
  activation: ["Active", "Pending", "Awaiting confirmation", "Expired"],
};
const labels = {
  source: "All sources",
  payment: "All payments",
  sync: "All registrations",
  activation: "All activations",
};
const fields = Object.keys(choices) as (keyof typeof choices)[];
const initial = { source: "", payment: "", sync: "", activation: "" };
const input = "h-10 min-w-0 rounded-lg border bg-surface px-2 text-sm";
function Purchases() {
  const [report, setReport] = useState<Report>(),
    [error, setError] = useState(""),
    [refresh, setRefresh] = useState(0),
    [loading, setLoading] = useState(true);
  const [selected, select] = useState(""),
    [attempts, setAttempts] = useState(false),
    [filters, setFilters] = useState(initial),
    [query, setQuery] = useState(""),
    [period, setPeriod] = useState(() => rangeFor("all")),
    [by, setBy] = useState<keyof typeof dates>("created");
  function reload() {
    setLoading(true);
    setError("");
    setRefresh((x) => x + 1);
  }
  useEffect(() => {
    let active = true;
    apiRequest<Report>("/api/admin/purchases")
      .then((data) => {
        if (active) setReport(data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refresh]);
  const all = report?.rows ?? [];
  const records = [...all, ...(report?.open ?? [])].sort((a, b) =>
    b.created.localeCompare(a.created),
  );
  const current = selected ? records.find((r) => r.id === selected) : undefined;
  const matching = records.filter((r) => {
    const time = r[by];
    return (
      (period.mode === "all" || (!!time && includesDay(time, period))) &&
      fields.every((key) => !filters[key] || filters[key] === r[key]) &&
      [
        r.name,
        r.email,
        r.phone,
        r.plan,
        r.partner,
        r.coupon,
        r.orderId,
        r.number,
        r.paymentId,
        r.status,
        r.lawyeredUser,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
  const orders = matching.filter((r) => r.number && r.status === "confirmed");
  const visible = attempts ? matching : orders;
  const count = (k: keyof Purchase, ...v: string[]) =>
    matching.filter((r) => v.includes(String(r[k]))).length;
  const stats = {
    "Total purchases": orders.length,
    "Successful payments": count("payment", "Paid"),
    "Pending payments": count("payment", "Pending"),
    "Failed payments": count("payment", "Failed"),
    "Active subscriptions": count("activation", "Active"),
    "Pending activations": count(
      "activation",
      "Pending",
      "Awaiting confirmation",
    ),
    "Failed registrations": count("sync", "failed"),
    "Expired subscriptions": count("activation", "Expired"),
  };
  return (
    <div className="min-w-0 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Purchases</h1>
          <p className="text-sm text-muted-foreground">
            Safar Suraksha · All dates in IST
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={loading} onClick={reload}>
            <RefreshCw />
            Refresh
          </Button>
          <Button
            disabled={!visible.length || loading}
            onClick={() => download(visible, attempts)}
          >
            <Download />
            Export CSV
          </Button>
        </div>
      </header>
      {error && (
        <p role="alert" className="text-danger-800">
          {error}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Object.entries(stats).map(([label, n], i) => (
          <article
            key={label}
            className={
              "rounded-xl border p-4 shadow-sm " +
              (i === 0 ? "bg-primary text-primary-foreground" : "bg-surface")
            }
          >
            <p className="text-xs font-medium opacity-80">{label}</p>
            <strong className="mt-1 block text-2xl">
              {report ? n.toLocaleString("en-IN") : "—"}
            </strong>
          </article>
        ))}
      </div>
      <section className="min-w-0 space-y-4 rounded-xl border bg-surface p-4">
        <div className="flex flex-wrap gap-2">
          {[false, true].map((tab) => (
            <Button
              size="sm"
              key={String(tab)}
              aria-pressed={attempts === tab}
              variant={attempts === tab ? "default" : "outline"}
              onClick={() => setAttempts(tab)}
            >
              {tab ? "Payment attempts" : "Purchases"} (
              {tab ? matching.length : orders.length})
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-full sm:w-80">
            <AdminSearch
              value={query}
              onChange={setQuery}
              placeholder="Customer, coupon, partner or order ID"
            />
          </div>
          <select
            className={input}
            value={by}
            aria-label="Date field"
            onChange={(e) => setBy(e.target.value as keyof typeof dates)}
          >
            {Object.entries(dates).map(([key, label]) => (
              <option value={key} key={key}>
                {label}
              </option>
            ))}
          </select>
          <PeriodPicker
            value={period}
            onChange={setPeriod}
            allowFuture={by === "expires" || by === "activated"}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {fields.map((k) => (
            <select
              key={k}
              className={input}
              aria-label={labels[k]}
              value={filters[k]}
              onChange={(e) => setFilters({ ...filters, [k]: e.target.value })}
            >
              <option value="">{labels[k]}</option>
              {choices[k].map((v) => (
                <option key={v} value={v}>
                  {syncLabel(v)}
                </option>
              ))}
            </select>
          ))}
          <Button
            variant="ghost"
            onClick={() => {
              setBy("created");
              setPeriod(rangeFor("all"));
              setQuery("");
              setFilters(initial);
            }}
          >
            Clear filters
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          {attempts
            ? "One row per recorded checkout, including completed orders. Older unsuccessful attempts may be missing."
            : "Only confirmed purchases are listed. Payment counts above include all matching attempts."}
        </p>
        {loading ? (
          <p role="status">Loading purchases…</p>
        ) : (
          <PagedList
            rows={visible}
            key={JSON.stringify([filters, attempts, period, query, by])}
            empty={
              attempts
                ? "No attempts match these filters."
                : "No confirmed purchases match. See Payment attempts for other orders."
            }
          >
            {(rows) => (
              <Table>
                <TableHeader>
                  <TableRow>
                    {[
                      "Order / Date",
                      "Customer",
                      "Plan / Source",
                      "Payable",
                      "Payment",
                      "Lawyered",
                      "Activation",
                      "Action",
                    ].map((h) => (
                      <TableHead key={h}>{h}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="whitespace-nowrap">
                        <button
                          className="text-xs font-semibold text-primary"
                          onClick={() => select(r.id)}
                        >
                          {r.number ?? r.orderId ?? "Checkout"}
                        </button>
                        <small className="block text-muted-foreground">
                          {date(r.created)}
                        </small>
                      </TableCell>
                      <TableCell className="min-w-32 font-medium">
                        {r.name ?? "—"}
                        <small className="block text-muted-foreground">
                          {r.phone}
                        </small>
                      </TableCell>
                      <TableCell className="min-w-36">
                        {r.plan}
                        <small className="block text-muted-foreground">
                          {r.source} {r.coupon}
                        </small>
                      </TableCell>
                      <TableCell className="font-semibold">
                        {money(r.total)}
                      </TableCell>
                      <TableCell>
                        <Status value={r.payment} />
                      </TableCell>
                      <TableCell>
                        <Status value={syncLabel(r.sync)} />
                      </TableCell>
                      <TableCell>
                        <Status value={r.activation} />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => select(r.id)}
                        >
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </PagedList>
        )}
      </section>
      {current && (
        <PurchaseDetails
          key={current.id}
          r={current}
          rows={all}
          select={select}
          reload={reload}
          configured={!!report?.configured}
        />
      )}
    </div>
  );
}
