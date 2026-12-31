import { useScope } from "@/features/admin/scope";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { money, date } from "@/features/admin/purchases";
import { periods, rangeFor } from "@/features/admin/period";
import { Button } from "@/shared/components/ui/button";

import { Requests, Balances } from "./Finance";
import { useAuth } from "@/shared/context/AuthContext";
import { cell } from "@/features/admin/purchases";
const endpoint = "/api/admin/payments";
const statuses = {
  successful: "Successful",
  pending: "Pending",
  failed: "Failed",
  cancelled: "Cancelled",
  unverified: "Unverified",
  free: "Zero payable",
};
const defaults = {
  SAFAR_SURAKSHA: "Safar Suraksha",
  REVIEW_RATING: "Review & Rating",
};
const sources = {
  direct: "Direct",
  agent: "Agent",
  franchise: "Franchise",
  unassigned: "Unassigned",
};
type Row = {
  id: string;
  created: string;
  verified?: string;
  driver?: string;
  name?: string;
  phone?: string;
  source: keyof typeof sources;
  service: string;
  status: keyof typeof statuses;
  plan?: string;
  partner?: string;
  coupon?: string;
  orderId?: string;
  paymentId?: string;
  reason?: string;
  amount: number;
  price: number;
  discount: number;
  wallet: number;
  tax: number;
  commission?: number | null;
  cost?: number;
  estimatedTax?: number | null;
  gross?: number | null;
  afterCommission?: number | null;
  costSource?: string;
  request?: string;
  observed?: string;
  evidence?: string;
  paidOut?: boolean;
};
type Report = {
  rows: Row[];
  totals: {
    discount: number;
    wallet: number;
    tax: number;
    cost?: number;
    estimatedTax?: number | null;
    gross?: number | null;
    afterCommission?: number | null;
    commission: number | null;
    unresolved: number;
    knownCommission: number;
    pending: number | null;
    paid: number;
    missingCost: number;
  };
  total: number;
  collected: number;
  counts: Record<string, number>;
};
const format = (v?: number | null) => money(v == null ? undefined : v / 100);
const field = "rounded-lg border bg-card px-3 py-2 text-sm min-w-0";
const initial = {
  q: "",
  status: "",
  source: "",
  service: "",
  ...rangeFor("all"),
};
export function Payments() {
  const { user } = useAuth();
  const can = (key: string) =>
    user?.role === "admin" || user?.reviewPermissions?.includes(key);
  const [tab, select] = useState("Transactions");
  return (
    <div className="space-y-4">
      <nav className="flex flex-wrap gap-2">
        {[
          "Transactions",
          "Wallet & withdrawals",
          ...(can("requests") ? ["Payment requests"] : []),
        ].map((t) => (
          <Button
            key={t}
            variant={tab === t ? "default" : "outline"}
            onClick={() => select(t)}
          >
            {t}
          </Button>
        ))}
      </nav>
      {tab === "Wallet & withdrawals" ? (
        <Balances />
      ) : tab === "Payment requests" && can("requests") ? (
        <Requests />
      ) : (
        <Transactions allowExport={!!can("export")} />
      )}
    </div>
  );
}
function Transactions({ allowExport }: { allowExport: boolean }) {
  const { user } = useAuth();
  const [checking, setChecking] = useState("");
  const [result, setResult] = useState<{ id: string; message: string }>();
  async function verify(orderId: string) {
    if (checking) return;
    setChecking(orderId);
    setResult(undefined);
    try {
      const reply = await apiRequest<{ message: string }>(
        endpoint + "/" + encodeURIComponent(orderId) + "/verify",
        { method: "POST" },
      );
      setResult({ id: orderId, message: reply.message });
      await refetch();
    } catch (error) {
      setResult({
        id: orderId,
        message:
          error instanceof Error ? error.message : "Verification unavailable.",
      });
    } finally {
      setChecking("");
    }
  }
  const [exportError, showError] = useState("");

  const [filters, set] = useState(initial);
  const [search, type] = useState("");
  const [driver, history] = useState("");
  const [page, go] = useState(1);
  const [id, open] = useState("");
  const scope = useScope();
  const services: Record<string, string> = {
    ...defaults,
    ...Object.fromEntries(scope.services.map((s) => [s.code, s.name])),
  };
  const { mode, ...query } = filters;
  if (scope.code) query.service = scope.code;
  const path =
    endpoint +
    (driver ? "/customer/" + driver : "") +
    "?" +
    new URLSearchParams({ ...query, page: String(page) });
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["payments", path],
    queryFn: () => apiRequest<Report>(path),
    retry: false,
  });
  async function download() {
    showError("");
    try {
      const result = await apiRequest<Report>(
        endpoint +
          "/export?" +
          new URLSearchParams({ ...query, ...(driver ? { driver } : {}) }),
      );
      const lines = [
        [
          "Attempt IST",
          "Customer",
          "Service",
          "Plan or purpose",
          "Source",
          "Partner",
          "Order",
          "Payment",
          "Status",
          "Payable INR",
          "Verified INR",
          "Discount INR",
          "Wallet INR",
          "GST INR",
          "Cost INR",
          "Cost source",
          "Estimated margin GST INR",
          "Gross profit INR",
          "Profit after commission INR",
          "Commission INR",
          "Verified IST",
          "Reason",
        ],
        ...result.rows.map((r) => [
          date(r.created),
          r.name,
          services[r.service] ?? r.service,
          r.plan ?? r.request,
          r.source,
          r.partner,
          r.orderId,
          r.paymentId,
          r.status,
          r.amount / 100,
          r.status === "successful" ? r.amount / 100 : 0,
          r.discount / 100,
          r.wallet / 100,
          r.tax / 100,
          r.cost == null ? "" : r.cost / 100,
          r.costSource,
          ...[r.estimatedTax, r.gross, r.afterCommission].map((v) =>
            v == null ? "" : v / 100,
          ),
          r.commission == null ? "" : r.commission / 100,
          date(r.verified),
          r.reason,
        ]),
      ];
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob(
          ["\uFEFF" + lines.map((row) => row.map(cell).join(",")).join("\r\n")],
          { type: "text/csv;charset=utf-8" },
        ),
      );
      link.download = "wahano-payments.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      showError("Could not export payments. Check permissions and retry.");
    }
  }
  function update(values: Partial<typeof initial>) {
    set({ ...filters, ...values });
    go(1);
    open("");
  }
  function reset(customer = "") {
    history(customer);
    type("");
    update(initial);
  }
  function select(
    label: string,
    options: Record<string, string>,
    key: "source" | "service" | "status" | "mode",
  ) {
    return (
      <select
        aria-label={label}
        className={field}
        value={filters[key]}
        onChange={(e) =>
          update(
            key === "mode"
              ? rangeFor(e.target.value)
              : { [key]: e.target.value },
          )
        }
      >
        {key !== "mode" && <option value="">{label}</option>}
        {Object.entries(options).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
    );
  }
  return (
    <main className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            {driver ? "Customer payment history" : "Payments"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {driver && data?.rows[0]?.name ? data.rows[0].name + " · " : ""}{" "}
            Filter by attempt date in IST. Collections include verified payments
            only.
          </p>
        </div>
        {driver && (
          <Button variant="outline" onClick={() => reset()}>
            All payments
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
          className={field + " sm:col-span-2"}
          aria-label="Search payments"
          maxLength={100}
          value={search}
          onChange={(e) => type(e.target.value)}
          placeholder="Name, mobile, partner, order or payment ID"
        />
        {!scope.shared && select("All services", services, "service")}
        {select("All sources", sources, "source")}
        {select("All statuses", statuses, "status")}
        {select("Attempt date", periods, "mode")}
        {mode === "custom" && (
          <>
            {(["from", "to"] as const).map((k) => (
              <label key={k} className="grid gap-1 text-xs capitalize">
                {k}
                <input
                  type="date"
                  className={field}
                  value={filters[k]}
                  onChange={(e) => update({ [k]: e.target.value })}
                />
              </label>
            ))}
          </>
        )}
        <Button type="submit">Search</Button>
        <Button type="button" variant="outline" onClick={() => reset(driver)}>
          Clear filters
        </Button>
      </form>
      {isPending ? (
        <p>Loading payments…</p>
      ) : error ? (
        <Button variant="outline" onClick={() => void refetch()}>
          {error.message} · Retry
        </Button>
      ) : (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Object.entries({
              "Verified collection": format(data.collected),
              "Total attempts": data.total,
              ...Object.fromEntries(
                Object.entries(statuses).map(([k, v]) => [v, data.counts[k]]),
              ),
            }).map(([label, value], i) => (
              <div
                key={label}
                className={
                  "rounded-xl border p-4 " +
                  (i === 0 ? "bg-brand-800 text-primary-foreground" : "bg-card")
                }
              >
                <div className="text-sm">{label}</div>
                <div className="mt-1 break-words text-xl font-bold tabular-nums">
                  {value}
                </div>
              </div>
            ))}
          </section>
          <section className="rounded-xl border bg-card p-4 space-y-3">
            <h2 className="font-semibold">
              Financial summary · current filters
            </h2>
            <p className="text-sm">
              Successful and zero-payable orders only. Commission is counted on
              verified paid sales.
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {Object.entries({
                Discounts: data.totals.discount,
                "Wallet redeemed": data.totals.wallet,
                Tax: data.totals.tax,
                ...(data.totals.cost === undefined
                  ? {}
                  : {
                      "Recorded cost": data.totals.cost,
                      "Estimated GST on margin": data.totals.estimatedTax,
                      "Gross profit": data.totals.gross,
                      "Profit after commission": data.totals.afterCommission,
                    }),
                "Commission generated": data.totals.commission,
                "Commission paid": data.totals.paid,
                "Commission outstanding": data.totals.pending,
              }).map(([k, v]) => (
                <div key={k} className={field}>
                  {k}
                  <br />
                  <strong>{v === null ? "Pending" : format(v)}</strong>
                </div>
              ))}
            </div>
            {!!data.totals.unresolved && (
              <p role="status">
                Unresolved commissions: {data.totals.unresolved}. Known
                subtotal: {format(data.totals.knownCommission)}.
              </p>
            )}
            {!!data.totals.missingCost && (
              <p>Cost missing on {data.totals.missingCost} orders.</p>
            )}
            {allowExport && (
              <Button variant="outline" onClick={() => void download()}>
                Export filtered CSV
              </Button>
            )}{" "}
            {exportError}
          </section>
          <div className="divide-y rounded-xl border bg-card">
            {!data.rows.length && <p className="p-6">No matching payments.</p>}
            {data.rows.map((r) => (
              <article key={r.id} className="p-4 text-sm">
                <button
                  type="button"
                  aria-expanded={id === r.id}
                  className="grid w-full gap-3 text-left sm:grid-cols-2 lg:grid-cols-4"
                  onClick={() => open(id === r.id ? "" : r.id)}
                >
                  <span className="break-words">
                    <strong>{r.name || "Unknown driver"}</strong>
                    <br />
                    {r.phone || "—"}
                  </span>
                  <span>
                    {services[r.service] ?? r.service}
                    <br />
                    {sources[r.source]} · {date(r.created)}
                  </span>
                  <span className="break-all">
                    {r.orderId || "No order ID"}
                    <br />
                    {r.paymentId || "—"}
                  </span>
                  <span className="lg:text-right">
                    <strong>{format(r.amount)}</strong> · {statuses[r.status]}
                    <br />
                    <span className="underline">
                      {id === r.id ? "Hide details" : "View details"}
                    </span>
                  </span>
                </button>
                {user?.role === "admin" &&
                  r.orderId?.startsWith("order_") &&
                  ["pending", "failed", "cancelled", "unverified"].includes(
                    r.status,
                  ) && (
                    <Button
                      className="mt-2"
                      variant="outline"
                      disabled={!!checking}
                      onClick={() => void verify(r.orderId!)}
                    >
                      {checking === r.orderId ? "Verifying…" : "Verify Payment"}
                    </Button>
                  )}
                {result && result.id === r.orderId && (
                  <p role="status" className="mt-2">
                    {result.message}
                  </p>
                )}
                {id === r.id && (
                  <div className="mt-4 space-y-4 rounded-xl bg-muted p-4">
                    <dl className="grid gap-4 sm:grid-cols-3">
                      {Object.entries({
                        Plan: r.plan,
                        "Custom request": r.request,
                        Verification: r.evidence,
                        "Last update (IST)": date(
                          r.observed ?? r.verified ?? r.created,
                        ),
                        ...(r.gross === undefined
                          ? {}
                          : {
                              "Recorded cost": format(r.cost),
                              "Cost source": r.costSource,
                              "Estimated GST on margin": format(r.estimatedTax),
                              "Gross profit": format(r.gross),
                              "Profit after commission":
                                r.afterCommission === null
                                  ? "Pending"
                                  : format(r.afterCommission),
                            }),
                        "Commission status":
                          r.commission === null
                            ? "Unresolved"
                            : r.commission && r.status === "successful"
                              ? r.paidOut
                                ? "Paid"
                                : "Outstanding"
                              : "—",
                        Partner: r.partner,
                        Coupon: r.coupon,
                        "Original price": format(r.price),
                        "Total discount (excluding wallet)": format(r.discount),
                        Wallet: format(r.wallet),
                        Tax: format(r.tax),
                        Payable: format(r.amount),
                        "Verified amount":
                          r.status === "successful" ? format(r.amount) : "—",
                        "Verified at (IST)": date(r.verified),
                        Commission:
                          r.commission === null
                            ? "Not available"
                            : format(r.commission),
                        Reason: r.reason,
                      }).map(([label, v]) => (
                        <div key={label}>
                          <dt className="text-muted-foreground">{label}</dt>
                          <dd className="break-words font-medium">
                            {v || "—"}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {r.driver && !driver && (
                      <Button onClick={() => reset(r.driver)}>
                        Customer history
                      </Button>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="outline"
              disabled={page === 1}
              onClick={() => {
                open("");
                go(page - 1);
              }}
            >
              Previous
            </Button>
            Page {page} of {Math.max(1, Math.ceil(data.total / 25))}
            <Button
              variant="outline"
              disabled={page * 25 >= data.total}
              onClick={() => {
                open("");
                go(page + 1);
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
