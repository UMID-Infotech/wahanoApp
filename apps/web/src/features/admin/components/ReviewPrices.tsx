import {
  marginInput,
  marginQuote,
} from "../../../../../../packages/utils/pricing.js";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
interface Rate {
  updatedAt?: string;
  features?: string[];
  benefits?: string[];
  _id: string;
  name: string;
  days: number;
  pricePaise: number;
  costPaise: number;
  gstPercent: number;
  active: boolean;
}
const base = "/api/admin/review-prices";
const money = (n: number) =>
  (n / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });
export function ReviewPrices({ back }: { back?: () => void }) {
  const [search, find] = useState(""),
    [status, filter] = useState(""),
    [history, show] = useState("");
  const log = useQuery({
    queryKey: ["pricing-log", history],
    enabled: !!history,
    queryFn: () =>
      apiRequest<{
        history: {
          at: string;
          identity: string;
          action: string;
          after?: Rate;
        }[];
      }>(base + "/" + history + "/history"),
  });
  const { data, refetch, isError, isPending } = useQuery({
    queryKey: ["review-prices"],
    gcTime: 0,
    queryFn: () =>
      apiRequest<{
        plans: Rate[];
        available: boolean;
        catalogueManaged?: boolean;
      }>(base),
  });
  const [rate, edit] = useState<Rate | null>(null),
    [price, setPrice] = useState(""),
    [cost, setCost] = useState(""),
    [busy, lock] = useState(false),
    [error, fail] = useState("");
  function open(row?: Rate) {
    show("");
    edit(
      row ?? {
        name: "",
        _id: "",
        days: 0,
        pricePaise: 0,
        costPaise: 0,
        gstPercent: NaN,
        active: false,
      },
    );
    setPrice(marginInput(row?.pricePaise, row?.costPaise, row?.gstPercent));
    setCost(row ? String(row.costPaise / 100) : "");
    fail("");
  }
  const vendor = Math.round(Number(cost) * 100),
    margin = Math.round(Number(price) * 100);
  const quote = marginQuote(vendor, margin, rate?.gstPercent ?? NaN);
  const paise = quote?.base ?? NaN;
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap gap-3">
        {back && (
          <Button variant="outline" onClick={back} disabled={busy}>
            ← Services
          </Button>
        )}
        {!rate && data && !data.catalogueManaged && (
          <Button onClick={() => open()}>Add duration</Button>
        )}
      </div>
      <h1 className="text-2xl font-bold">Review & rating pricing</h1>
      <p className="text-sm text-muted-foreground">
        {data?.catalogueManaged
          ? "Pricing is shared with Manage Services. These settings do not start subscriptions."
          : "Enter margin before GST and supplier cost including GST. These settings do not start subscriptions."}
      </p>
      {!rate && data && (
        <>
          <div className="flex gap-3">
            <Input
              placeholder="Search by plan name or days"
              value={search}
              onChange={(e) => find(e.target.value)}
            />
            <select
              aria-label="Plan status"
              className="rounded border p-2"
              value={status}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">All plans</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
          {!data.available && (
            <p>Purchases are disabled in service settings.</p>
          )}
        </>
      )}
      {isPending ? (
        "Loading…"
      ) : isError ? (
        <Button onClick={() => refetch()}>Retry</Button>
      ) : rate ? (
        <form
          className="space-y-5 rounded-xl border bg-card p-5"
          onSubmit={async (e) => {
            e.preventDefault();
            if (
              !price.trim() ||
              !cost.trim() ||
              !Number.isSafeInteger(rate.days) ||
              rate.days < 1 ||
              !Number.isFinite(rate.gstPercent) ||
              rate.gstPercent < 0 ||
              rate.gstPercent > 100 ||
              !Number.isSafeInteger(paise) ||
              !Number.isSafeInteger(vendor) ||
              paise < 0 ||
              vendor < 0 ||
              paise > 1000000000 ||
              vendor > 1000000000
            ) {
              fail("Enter valid margin, cost, GST and validity.");
              return;
            }
            const previous = data?.plans.find((p) => p._id === rate._id);
            if (
              (!previous ||
                previous.days !== rate.days ||
                previous.pricePaise !== paise ||
                previous.costPaise !== vendor ||
                previous.gstPercent !== rate.gstPercent) &&
              !window.confirm(
                "Save pricing for " +
                  rate.name +
                  "? " +
                  money(paise + Math.round((paise * rate.gstPercent) / 100)) +
                  " · Cost " +
                  money(vendor) +
                  " · GST " +
                  rate.gstPercent +
                  "% · " +
                  rate.days +
                  " days",
              )
            )
              return;
            lock(true);
            fail("");
            try {
              const response = await apiRequest<{ plan: Rate }>(
                base + (rate._id ? "/" + rate._id : ""),
                {
                  method: rate._id ? "PUT" : "POST",
                  body: {
                    updatedAt: rate.updatedAt,
                    name: rate.name,
                    features: rate.features?.filter((x) => x.trim()),
                    benefits: rate.benefits?.filter((x) => x.trim()),
                    days: rate.days,
                    pricePaise: paise,
                    costPaise: vendor,
                    gstPercent: rate.gstPercent,
                    active: rate.active,
                  },
                },
              );
              const saved = response?.plan;
              if (
                !saved?._id ||
                !saved.updatedAt ||
                (rate._id && saved._id !== rate._id) ||
                saved.days !== rate.days ||
                saved.pricePaise !== paise ||
                saved.costPaise !== vendor ||
                saved.gstPercent !== rate.gstPercent ||
                saved.active !== rate.active ||
                saved.name !== rate.name.trim()
              )
                throw new Error(
                  "Pricing response could not be verified. Reload the list before retrying.",
                );
              // Keep the newly persisted ID/version if the subsequent reload fails.
              edit(saved);
              const refreshed = await refetch();
              if (refreshed.isError)
                throw new Error(
                  "Plan saved, but reloading failed. Refresh the list before retrying.",
                );
              edit(null);
            } catch (e) {
              fail(e instanceof Error ? e.message : "Save failed.");
            } finally {
              lock(false);
            }
          }}
        >
          <fieldset
            className="grid gap-5 text-sm sm:grid-cols-2"
            disabled={busy}
          >
            <label>
              Plan name
              <Input
                required
                value={rate.name}
                disabled={data?.catalogueManaged}
                maxLength={120}
                onChange={(e) => edit({ ...rate, name: e.target.value })}
              />
            </label>
            <label>
              Validity (days)
              <Input
                required
                type="number"
                min={1}
                max={36500}
                value={rate.days || ""}
                onChange={(e) =>
                  edit({ ...rate, days: Number(e.target.value) })
                }
              />
            </label>
            <label>
              Wahano margin (₹)
              <Input
                type="number"
                required
                min={0}
                step=".01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </label>
            <label>
              Cost to Wahano (₹, GST included)
              <Input
                type="number"
                required
                min={0}
                step=".01"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />
            </label>
            <label>
              GST (%)
              <Input
                type="number"
                min={0}
                max={100}
                required
                step=".01"
                value={Number.isFinite(rate.gstPercent) ? rate.gstPercent : ""}
                onChange={(e) =>
                  edit({
                    ...rate,
                    gstPercent:
                      e.target.value === "" ? NaN : Number(e.target.value),
                  })
                }
              />
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={rate.active}
                disabled={data?.catalogueManaged}
                onChange={(e) => edit({ ...rate, active: e.target.checked })}
              />
              Active plan
            </label>
            {(["features", "benefits"] as const).map((k) => (
              <label key={k} className="capitalize">
                {k}{" "}
                <span className="normal-case text-muted-foreground">
                  (one per line)
                </span>
                <textarea
                  className="block w-full rounded-md border p-2"
                  rows={4}
                  disabled={data?.catalogueManaged}
                  value={rate[k]?.join("\n") ?? ""}
                  onChange={(e) =>
                    edit({ ...rate, [k]: e.target.value.split("\n") })
                  }
                />
              </label>
            ))}
          </fieldset>
          <div className="rounded-lg bg-muted p-3 text-sm">
            {price.trim() && cost.trim() && Number.isFinite(rate.gstPercent)
              ? "Payable " +
                money(paise + Math.round((paise * rate.gstPercent) / 100)) +
                " · Margin before commission " +
                money(margin) +
                " · Estimated GST on margin " +
                money(quote?.estimatedTax ?? 0)
              : "Enter pricing to calculate payable amount and margin."}
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="flex gap-3">
            <Button disabled={busy}>Save pricing</Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => edit(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        data?.plans
          .filter(
            (p) =>
              (!status || String(!!p.active) === status) &&
              (p.name + " " + p.days)
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
          )
          .map((item) => (
            <div
              key={item._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5"
            >
              <div>
                <h2 className="font-semibold">
                  {item.name} · {item.days} days
                </h2>
                <p className="text-sm">
                  {money(item.pricePaise)} + {item.gstPercent}% GST · Cost{" "}
                  {money(item.costPaise)} ·{" "}
                  {item.active ? "Active" : "Inactive"}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => show(history === item._id ? "" : item._id)}
              >
                History
              </Button>
              {history === item._id && (
                <div className="order-last w-full text-sm">
                  {log.isPending
                    ? "Loading…"
                    : log.isError
                      ? "History unavailable"
                      : log.data?.history.length
                        ? log.data.history.map((h) => (
                            <p key={h.at}>
                              {new Date(h.at).toLocaleString("en-IN")} ·{" "}
                              {h.identity} · {h.action} {h.after?.name}{" "}
                              {h.after?.pricePaise != null &&
                                money(h.after.pricePaise)}{" "}
                              · {h.after?.days} days ·{" "}
                              {h.after?.active ? "Active" : "Inactive"}
                            </p>
                          ))
                        : "No changes recorded."}
                </div>
              )}
              <Button variant="outline" onClick={() => open(item)}>
                Edit pricing
              </Button>
            </div>
          ))
      )}
    </section>
  );
}
