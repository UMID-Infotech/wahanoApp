import { useScope } from "@/features/admin/scope";
import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { money, date } from "@/features/admin/purchases";
import { Button } from "@/shared/components/ui/button";

const url = "/api/admin/payment-requests";
type Option = { _id: string; name: string; phone?: string };
type RequestRow = {
  _id: string;
  driver: string;
  service: Option | null;
  status: string;
  createdAt: string;
  instructions?: string;
  purpose: string;
  amountPaise: number;
  orderReady: boolean;
  history?: {
    note: string;
    at: string;
    orderId?: string;
    paymentId?: string;
  }[];
};
type Data = { drivers: Option[]; services: Option[]; rows: RequestRow[] };
const field = "rounded-lg border bg-card p-2 w-full min-w-0 text-sm";
export function Requests() {
  const scope = useScope();
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["payment-requests"],
    queryFn: () => apiRequest<Data>(url),
  });
  const request = useRef("");
  const [filter, set] = useState("");
  const action = useMutation({
    mutationFn: ({ id, body }: { id?: string; body?: object }) =>
      apiRequest<{ status: string }>(url + (id ? "/" + id + "/cancel" : ""), {
        method: "POST",
        body,
      }),
    onSuccess: () => refetch(),
  });
  if (isPending) return <p>Loading requests…</p>;
  if (error)
    return (
      <Button onClick={() => void refetch()}>{error.message} · Retry</Button>
    );
  const available = !scope.id || data.services.some((s) => s._id === scope.id);
  const rows = data.rows.filter(
    (r) => !scope.id || r.service?._id === scope.id,
  );
  const drivers = new Map(data.drivers.map((d) => [d._id, d]));
  return (
    <section className="space-y-4">
      <h2 className="font-semibold text-xl">Custom payment requests</h2>
      <p className="text-sm">
        Collection only. A request does not activate a plan or issue rewards.
        Cancellation is available until checkout starts.
      </p>
      {!available && (
        <p>
          This service is unavailable for new requests. Existing requests are
          listed below.
        </p>
      )}
      <form
        className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2"
        onChange={() => {
          request.current = "";
          action.reset();
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fields = Object.fromEntries(new FormData(form));
          const amountPaise = Math.round(Number(fields["amount"]) * 100);
          request.current ||= crypto.randomUUID();
          action.mutate(
            {
              body: {
                driver: fields["driver"],
                service: fields["service"],
                amountPaise,
                purpose: fields["purpose"],
                instructions: fields["instructions"],
                requestKey: request.current,
              },
            },
            {
              onSuccess: () => {
                form.reset();
                request.current = "";
              },
            },
          );
        }}
      >
        <fieldset
          disabled={action.isPending || !available}
          className="contents"
        >
          <label>
            Driver
            <select required className={field} name="driver" defaultValue="">
              <option value="">Select driver</option>
              {data.drivers.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} · {d.phone}
                </option>
              ))}
            </select>
          </label>
          <label>
            Service
            <select
              required
              className={field}
              name="service"
              defaultValue={scope.id}
            >
              <option value="">Select service</option>
              {data.services
                .filter((s) => !scope.id || s._id === scope.id)
                .map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Amount (₹)
            <input
              name="amount"
              type="number"
              min="0.01"
              step="0.01"
              required
              className={field}
            />
          </label>
          <label>
            Purpose
            <input name="purpose" maxLength={150} required className={field} />
          </label>
          <label className="sm:col-span-2">
            Instructions
            <textarea name="instructions" maxLength={1000} className={field} />
          </label>
          <Button type="submit">Create request</Button>
        </fieldset>
      </form>
      <p role="status">
        {action.error?.message ??
          (action.data ? "Request status · " + action.data.status : "")}
      </p>
      <input
        aria-label="Filter requests"
        placeholder="Search driver, purpose, status or gateway ID"
        className={field}
        value={filter}
        onChange={(e) => set(e.target.value)}
      />
      {!rows.length && <p>No payment requests.</p>}
      {rows.map((r) => {
        const d = drivers.get(r.driver);
        if (
          ![
            d?.name,
            d?.phone,
            r.purpose,
            r.status,
            r.driver,
            ...(r.history ?? []).flatMap((h) => [h.paymentId, h.orderId]),
          ]
            .join(" ")
            .toLowerCase()
            .includes(filter.trim().toLowerCase())
        )
          return null;
        return (
          <details
            key={r._id}
            className="rounded-xl border p-4 text-sm break-words"
          >
            <summary className="cursor-pointer">
              <strong>
                {d?.name ?? r.driver} · {money(r.amountPaise / 100)}
              </strong>{" "}
              · {r.service?.name ?? "Unassigned"} · {r.status} ·{" "}
              {date(r.createdAt)} · {r.purpose}
            </summary>
            <p className="my-2">
              {r.service?.name} · {r.instructions}
            </p>
            {r.history?.map((h, i) => (
              <p key={i}>
                {date(h.at)} · {h.note} {h.orderId} {h.paymentId}
              </p>
            ))}
            {r.status === "pending" && !r.orderReady && (
              <Button
                variant="outline"
                disabled={action.isPending}
                onClick={() => {
                  if (window.confirm("Cancel this payment request?"))
                    action.mutate({ id: r._id });
                }}
              >
                Cancel request
              </Button>
            )}
          </details>
        );
      })}
    </section>
  );
}
type Balances = {
  issued: number;
  redeemed: number;
  outstanding: number;
  locked: number;
  withdrawals: { _id: string; count: number; amount: number }[];
};
export function Balances() {
  const scope = useScope();
  const { data, error, refetch } = useQuery({
    queryKey: ["finance-balances", scope.id],
    queryFn: () =>
      apiRequest<Balances>(
        "/api/admin/payments/balances?serviceId=" + scope.id,
      ),
  });
  if (error)
    return (
      <Button onClick={() => void refetch()}>{error.message} · Retry</Button>
    );
  if (!data) return <p>Loading balances…</p>;
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">
        Wallet &amp; partner withdrawals
      </h2>
      <p>All customers · All time · Outstanding coins include locked coins.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {Object.entries({
          "Coins issued": data.issued,
          "Coins redeemed": data.redeemed,
          "Coins outstanding": data.outstanding,
          "Coins locked": data.locked,
        }).map(([k, v]) => (
          <div className={field} key={k}>
            {k} · <strong>{v}</strong>
          </div>
        ))}
      </div>
      <h3 className="font-semibold">Withdrawal requests</h3>
      {["pending", "approved", "paid", "rejected"].map((k) => {
        const row = data.withdrawals.find((w) => w._id === k);
        return (
          <div key={k} className={field + " capitalize"}>
            {k} · {row?.count ?? 0} requests ·{" "}
            <strong>{money((row?.amount ?? 0) / 100)}</strong>
          </div>
        );
      })}
    </section>
  );
}
