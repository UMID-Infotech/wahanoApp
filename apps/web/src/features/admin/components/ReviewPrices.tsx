import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
interface Rate {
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
export function ReviewPrices({ back }: { back: () => void }) {
  const { data, refetch, isError, isPending } = useQuery({
    queryKey: ["review-prices"],
    queryFn: () => apiRequest<{ plans: Rate[] }>(base),
  });
  const [rate, edit] = useState<Rate | null>(null),
    [price, setPrice] = useState(""),
    [cost, setCost] = useState(""),
    [busy, lock] = useState(false),
    [error, fail] = useState("");
  function open(row?: Rate) {
    edit(
      row ?? {
        name: "",
        _id: "",
        days: 30,
        pricePaise: 0,
        costPaise: 0,
        gstPercent: 0,
        active: false,
      },
    );
    setPrice(row ? String(row.pricePaise / 100) : "");
    setCost(row ? String(row.costPaise / 100) : "");
    fail("");
  }
  const paise = Math.round(Number(price) * 100),
    vendor = Math.round(Number(cost) * 100);
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" onClick={back} disabled={busy}>
          ← Services
        </Button>
        {!rate && <Button onClick={() => open()}>Add duration</Button>}
      </div>
      <h1 className="text-2xl font-bold">Review & rating pricing</h1>
      <p className="text-sm text-muted-foreground">
        Each plan has its own validity. Prices exclude GST. These settings do
        not start subscriptions.
      </p>
      {isPending ? (
        "Loading…"
      ) : isError ? (
        <Button onClick={() => refetch()}>Retry</Button>
      ) : rate ? (
        <form
          className="space-y-5 rounded-xl border bg-card p-5"
          onSubmit={async (e) => {
            e.preventDefault();
            lock(true);
            fail("");
            try {
              await apiRequest(base + (rate._id ? "/" + rate._id : ""), {
                method: rate._id ? "PUT" : "POST",
                body: {
                  name: rate.name,
                  days: rate.days,
                  pricePaise: paise,
                  costPaise: vendor,
                  gstPercent: rate.gstPercent,
                  active: rate.active,
                },
              });
              await refetch();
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
              Selling price (₹)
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
              Service purchase cost (₹)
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
                value={rate.gstPercent}
                onChange={(e) =>
                  edit({ ...rate, gstPercent: Number(e.target.value) })
                }
              />
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={rate.active}
                onChange={(e) => edit({ ...rate, active: e.target.checked })}
              />
              Active plan
            </label>
          </fieldset>
          <div className="rounded-lg bg-muted p-3 text-sm">
            Payable {money(paise + Math.round((paise * rate.gstPercent) / 100))}{" "}
            · Margin before commission {money(paise - vendor)}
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
        data?.plans.map((item) => (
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
                {money(item.costPaise)} · {item.active ? "Active" : "Inactive"}
              </p>
            </div>
            <Button variant="outline" onClick={() => open(item)}>
              Edit pricing
            </Button>
          </div>
        ))
      )}
    </section>
  );
}
