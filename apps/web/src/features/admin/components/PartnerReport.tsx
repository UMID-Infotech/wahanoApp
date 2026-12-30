import { ROLE_LABELS } from "@/shared/types/auth";
import { useSales, totals, day } from "./useSales";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { getAgents, getAgentById } from "@/shared/api/agentService";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { PagedList } from "./AdminControls";
import { stamp, select } from "../accessFormat";
const money = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export function Metrics({
  values,
}: {
  values: Record<string, string | number>;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {Object.entries(values).map(([title, value], i) => (
        <div
          key={title}
          className={
            "min-w-0 rounded-xl border p-4 shadow-sm " +
            (i === 0 ? "bg-primary text-primary-foreground" : "bg-card")
          }
        >
          <p className="text-xs font-medium opacity-80">{title}</p>
          <p className="mt-2 break-words text-xl font-bold tracking-tight">
            {value}
          </p>
        </div>
      ))}
    </div>
  );
}
const tabs = ["Overview", "Sales", "Commissions", "Withdrawals"];
export function PartnerReport({ id }: { id?: string }) {
  const [tab, change] = useState(id ? 0 : 2),
    [query, search] = useState(""),
    [status, filter] = useState("");
  const report = useSales(id);
  const profiles = useQuery({
    queryKey: ["partner-names", id],
    queryFn: async () => (id ? [await getAgentById(id)] : getAgents()),
  });
  if (report.isPending || profiles.isPending)
    return <p>Loading partner details…</p>;
  if (!report.data || !profiles.data)
    return (
      <p role="alert">Unable to load partner details. Refresh to retry.</p>
    );
  const names = new Map(profiles.data.map((a) => [a._id, a.name]));
  const a = id ? profiles.data[0] : undefined;
  const { month, rates, services } = report.data;
  const matches = report.rows.filter(
    (r) =>
      (!status || r.status === status) &&
      [names.get(r.partner), r.number, r.driver, r.reference, r.plan]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  );
  const rows = tab === 3 ? matches.filter((r) => r.requestedAt) : matches;
  const t = totals(rows);
  const count = report.data.rows.filter(
    (r) => r.service === "SAFAR_SURAKSHA" && day(r.date).startsWith(month),
  ).length;
  const target = rates?.target;
  return (
    <div className="space-y-5">
      {a && (
        <Link
          className="text-sm font-semibold text-primary"
          to={
            a.role === "on_role_agent" ? "/admin/agents" : "/admin/franchises"
          }
        >
          ← {a.role === "on_role_agent" ? "Agents" : "Franchises"}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            {a?.name ?? "Partner commissions"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {a
              ? (a.role === "on_role_agent"
                  ? "Internal agent"
                  : ROLE_LABELS.off_role_agent) +
                " · " +
                a.status
              : "Verified paid sales and partner balances"}
          </p>
        </div>
        {a && (
          <Button asChild variant="outline">
            <Link to="/admin/agents/$id/edit" params={{ id: a._id }}>
              Edit profile
            </Link>
          </Button>
        )}
      </div>
      {a && (
        <div className="flex flex-wrap gap-2">
          {tabs.map((title, k) => (
            <Button
              key={title}
              size="sm"
              variant={tab === k ? "default" : "outline"}
              onClick={() => {
                change(k);
                filter("");
                search("");
              }}
            >
              {title}
            </Button>
          ))}
        </div>
      )}
      {a && tab === 0 && (
        <>
          <div className="grid gap-4 rounded-2xl border bg-card p-5 text-sm sm:grid-cols-2 xl:grid-cols-3">
            {Object.entries({
              Contact: a.phone,
              Email: a.email,
              Location: [a.city, a.state].filter(Boolean).join(", "),
              Registered: stamp(a.createdAt),
              "Referral code":
                a.coupon && a.coupon.code + " · " + a.coupon.status,
              "Customer discount": a.coupon && money(a.coupon.discountAmount),
            }).map(([key, v]) => (
              <div key={key} className="min-w-0 break-words">
                <p className="text-xs text-muted-foreground">{key}</p>
                <strong>{v || "—"}</strong>
              </div>
            ))}
          </div>
          {a.role === "off_role_agent" &&
            rates &&
            target != null &&
            (!report.service || report.service === "SAFAR_SURAKSHA") && (
              <section className="space-y-3 rounded-2xl border bg-card p-5">
                <h2 className="font-semibold">
                  Safar Suraksha · Monthly target · {month} IST
                </h2>
                <div className="flex justify-between text-sm">
                  <strong>
                    {count} / {target} sales
                  </strong>
                  <span>{Math.max(0, target - count)} remaining</span>
                </div>
                <progress
                  aria-label="Monthly target"
                  className="h-3 w-full accent-primary"
                  value={Math.min(count, target)}
                  max={target}
                />
                <p className="text-sm">
                  Next sale{" "}
                  {money(
                    (count >= target
                      ? rates.aboveTargetPaise
                      : rates.franchisePaise) / 100,
                  )}{" "}
                  · After target {money(rates.aboveTargetPaise / 100)} · Known
                  earnings this month{" "}
                  {money(
                    totals(
                      report.data.rows.filter(
                        (r) =>
                          r.service === "SAFAR_SURAKSHA" &&
                          day(r.date).startsWith(month),
                      ),
                    ).earned,
                  )}
                </p>
              </section>
            )}
        </>
      )}
      {!rates && (!report.service || report.service === "SAFAR_SURAKSHA") && (
        <p>Safar commission rules not configured or invalid.</p>
      )}
      {report.controls}
      {!!t.unresolved && (
        <p role="status">
          Unresolved commissions: {t.unresolved}. Balances include known amounts
          only.
        </p>
      )}
      {tab !== 0 && (
        <div className="flex flex-wrap gap-3">
          <Input
            className="max-w-md"
            placeholder="Search partner, driver, sale or transaction"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <select
            aria-label="Withdrawal status"
            className={select}
            value={status}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">All statuses</option>
            {[
              "available",
              "unresolved",
              "pending",
              "approved",
              "paid",
              "rejected",
            ]
              .filter((k) => tab !== 3 || k !== "available")
              .map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
          </select>
        </div>
      )}
      <Metrics
        values={{
          [t.unresolved ? "Known earnings" : "Earned"]: money(t.earned),
          Sales: t.count,
          "Revenue collected": money(t.revenue),
          "Total unpaid": t.unresolved ? "Pending" : money(t.unpaid),
          "Available to request": money(t.available),
          Requested: money(t.pending),
          "Approved, awaiting payment": money(t.approved),
          Paid: money(t.paid),
        }}
      />
      <p className="text-xs text-muted-foreground">
        Balances use the selected sale dates. Rejected amounts are available to
        request again.
      </p>
      {tab !== 0 && (
        <PagedList
          key={report.key + tab + status + query}
          rows={rows}
          empty="No matching sales."
        >
          {(items) => (
            <div className="divide-y rounded-2xl border bg-card px-4">
              {items.map((r) => (
                <div
                  className="grid gap-3 py-4 text-sm sm:grid-cols-2 xl:grid-cols-4"
                  key={r.service + r.number}
                >
                  <div className="min-w-0 break-words">
                    {!id && (
                      <Link
                        className="font-semibold text-primary"
                        to="/admin/partners/$id"
                        params={{ id: r.partner }}
                      >
                        {names.get(r.partner) || "Partner"}
                      </Link>
                    )}
                    <p>{r.driver}</p>
                    <p className="text-xs text-muted-foreground">{r.number}</p>
                    <p>{stamp(r.date)}</p>
                  </div>
                  <div>
                    <strong>
                      {services.find((s) => s.code === r.service)?.name ??
                        r.service}
                    </strong>
                    <p>{r.plan}</p>
                    <p>{money(r.amount)} collected</p>
                  </div>
                  <div>
                    <strong>
                      {r.commission == null
                        ? "Commission not available"
                        : money(r.commission) + " commission"}
                    </strong>
                    <p>
                      Sale #{r.ordinal} ·{" "}
                      {r.version ? "Rule v" + r.version : "Legacy rate"}
                    </p>
                    <p className="capitalize text-primary">{r.status}</p>
                  </div>
                  <div className="min-w-0 break-words text-xs leading-5">
                    {r.requestedAt && <p>Requested · {stamp(r.requestedAt)}</p>}
                    {r.approvedAt && <p>Approved · {stamp(r.approvedAt)}</p>}
                    {r.processedAt && (
                      <p>
                        {r.status === "paid" ? "Paid" : "Rejected"} ·{" "}
                        {stamp(r.processedAt)}
                      </p>
                    )}
                    {r.reference && <p>Ref · {r.reference}</p>}
                    {r.reason && <p>Reason · {r.reason}</p>}
                    {r.previous?.map((p, i) => (
                      <p key={i}>
                        Prior request · {stamp(p.requestedAt)} · Rejected ·{" "}
                        {p.reason}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </PagedList>
      )}
    </div>
  );
}
