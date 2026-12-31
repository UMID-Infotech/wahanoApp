import {
  marginInput,
  marginQuote,
} from "../../../../../../packages/utils/pricing.js";
import { useScope } from "@/features/admin/scope";
import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { money, date } from "@/features/admin/purchases";
import { Button } from "@/shared/components/ui/button";

const url = "/api/admin/payment-requests";
type Option = {
  _id: string;
  name: string;
  phone?: string;
  pricePaise?: number;
  costPaise?: number;
  gstPercent?: number;
  isActive?: boolean;
  comingSoon?: boolean;
};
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
  const [pricing, update] = useState({
    scope: "",
    service: "",
    cost: "",
    margin: "",
    rate: "",
  });
  const defaults = (id: string) => {
    const s = data?.services.find((s) => s._id === id);
    return {
      scope: scope.id,
      service: id,
      cost: s?.costPaise == null ? "" : String(s.costPaise / 100),
      margin: marginInput(s?.pricePaise, s?.costPaise, s?.gstPercent),
      rate: String(s?.gstPercent ?? ""),
    };
  };
  const current = pricing.scope === scope.id ? pricing : defaults(scope.id);
  const costPaise = Math.round(Number(current.cost) * 100),
    marginPaise = Math.round(Number(current.margin) * 100),
    marginRate = Number(current.rate);
  const quote =
    current.cost && current.margin && current.rate
      ? marginQuote(costPaise, marginPaise, marginRate)
      : undefined;
  const request = useRef("");
  const [query, setQuery] = useState("");
  const [selected, select] = useState("");
  const [searching, showResults] = useState(false);
  function clearDriver() {
    setQuery("");
    select("");
    showResults(false);
  }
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
  const term = query.trim().toLowerCase();
  const digits = term.replace(/\D/g, "");
  const matches = term
    ? data.drivers
        .filter(
          (d) =>
            d.name.toLowerCase().includes(term) ||
            (digits &&
              d.phone
                ?.replace(/\D/g, "")
                .includes(digits.replace(/^91(?=\d{10}$)/, ""))),
        )
        .slice(0, 20)
    : [];
  const rows = data.rows.filter(
    (r) => !scope.id || r.service?._id === scope.id,
  );
  const drivers = new Map(data.drivers.map((d) => [d._id, d]));
  return (
    <section className="space-y-4">
      <h2 className="font-semibold text-xl">Custom payment requests</h2>
      <p className="text-sm">
        Successful requests count towards revenue. A request does not activate a
        plan or issue rewards. Cancellation is available until checkout starts.
      </p>
      <form
        className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2"
        onChange={() => {
          request.current = "";
          action.reset();
        }}
        onSubmit={(e) => {
          e.preventDefault();
          if (!drivers.has(selected)) return;
          const form = e.currentTarget;
          const fields = Object.fromEntries(new FormData(form));
          if (!quote?.amount) return;
          const amountPaise = quote.amount;
          request.current ||= crypto.randomUUID();
          action.mutate(
            {
              body: {
                driver: selected,
                service: fields["service"],
                amountPaise,
                costPaise,
                marginPaise,
                marginRate,
                purpose: fields["purpose"],
                instructions: fields["instructions"],
                requestKey: request.current,
              },
            },
            {
              onSuccess: () => {
                form.reset();
                update(defaults(scope.id));
                clearDriver();
                request.current = "";
              },
            },
          );
        }}
      >
        <fieldset disabled={action.isPending} className="contents">
          <div
            className="relative min-w-0"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget))
                showResults(false);
            }}
          >
            <label htmlFor="request-driver">Driver</label>
            <input
              id="request-driver"
              required
              autoComplete="off"
              className={field}
              placeholder="Search by name or mobile number"
              value={query}
              onFocus={() => showResults(true)}
              onKeyDown={(e) => {
                if (e.key === "Escape") showResults(false);
              }}
              onChange={(e) => {
                setQuery(e.target.value);
                select("");
                showResults(true);
              }}
            />
            {searching && term && !selected && (
              <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-lg border bg-card shadow-lg">
                {matches.length === 0 ? (
                  <p className="p-3 text-sm">No matching drivers</p>
                ) : (
                  matches.map((d) => (
                    <button
                      type="button"
                      key={d._id}
                      onMouseDown={(event) => event.preventDefault()}
                      className="block w-full px-3 py-2 text-left text-sm hover:bg-muted focus:bg-muted"
                      onClick={() => {
                        select(d._id);
                        setQuery([d.name, d.phone].filter(Boolean).join(" · "));
                        showResults(false);
                        request.current = "";
                        action.reset();
                      }}
                    >
                      {d.name} · {d.phone}
                    </button>
                  ))
                )}
              </div>
            )}
            {term && !selected && !searching && (
              <small>Select a matching driver to continue.</small>
            )}
          </div>
          <label>
            Service
            <select
              required
              className={field}
              name="service"
              key={scope.id}
              value={current.service}
              onChange={(e) => update(defaults(e.target.value))}
            >
              <option value="">Select service</option>
              {data.services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ·{" "}
                  {s.comingSoon
                    ? "Coming Soon"
                    : s.isActive
                      ? "Active"
                      : "Inactive"}
                </option>
              ))}
            </select>
          </label>
          {(
            [
              ["cost", "Cost to Wahano (₹, GST included)"],
              ["margin", "Wahano margin (₹, before GST)"],
              ["rate", "GST on margin (%)"],
            ] as const
          ).map(([key, title]) => (
            <label key={key}>
              {title}
              <input
                type="number"
                min="0"
                step="0.01"
                max={key === "rate" ? 100 : 10000000}
                required
                value={current[key]}
                onChange={(e) => update({ ...current, [key]: e.target.value })}
                className={field}
              />
            </label>
          ))}
          <div
            className="rounded-lg bg-muted p-3 sm:col-span-2"
            aria-live="polite"
          >
            {quote?.amount ? (
              <>
                <strong>Driver pays {money(quote.amount / 100)}</strong>
                <p>
                  Estimated GST on margin {money(quote.estimatedTax / 100)} ·
                  Margin including GST {money((quote.amount - costPaise) / 100)}{" "}
                  · Expected gross profit {money(marginPaise / 100)}
                </p>
              </>
            ) : (
              "Enter cost, margin and GST for a positive total. Enter 0 for a confirmed zero cost."
            )}
          </div>
          <label>
            Purpose
            <input name="purpose" maxLength={150} required className={field} />
          </label>
          <label className="sm:col-span-2">
            Instructions
            <textarea name="instructions" maxLength={1000} className={field} />
          </label>
          <Button
            type="submit"
            disabled={!drivers.has(selected) || !quote?.amount}
          >
            Create request
          </Button>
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
