import {
  realisedMargin,
  validRate,
} from "../../../../../../packages/utils/pricing.js";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/shared/components/ui/sheet";
import { Button } from "@/shared/components/ui/button";
import { apiRequest } from "@/shared/api/api";
import { money } from "../purchases";

type Order = {
  key: string;
  reference: string;
  service: string;
  code: string;
  plan: string;
  planKey?: string;
  orderedAt: string;
  price: number;
  amount: number;
  custom?: boolean;
};
type History = {
  admin: string;
  reason: string;
  at: string;
  paise: number;
  marginRate?: number;
  reference: string;
  service: string;
  plan: string;
  key: string;
};
type Data = { missing: Order[]; history: History[] };
type Props = {
  params: string;
  orders: number;
  missing: number;
  cost: number;

  finance: boolean;
};
const field = "rounded-lg border bg-surface px-3 py-2 text-sm min-w-0";
const cash = (n: number) => money(n / 100);
const date = (s: string) =>
  new Date(s).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
function amount(value: string) {
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return -1;
  const n = Math.round(Number(value) * 100);
  return n <= 10000000000 ? n : -1;
}

export function CostCorrections(props: Props) {
  const [open, toggle] = useState(false);
  const [notice, setNotice] = useState("");
  const [history, showHistory] = useState(false);
  const [saving, save] = useState(false);
  const { missing, orders, cost, finance } = props;
  if (!missing && !finance && !notice) return null;
  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        if (!saving) toggle(v);
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        {missing > 0 && (
          <p className="text-muted-foreground">
            <strong>
              Cost recorded for {orders - missing} of {orders} orders
            </strong>
            {orders > missing
              ? " · Known subtotal " + cash(cost)
              : " · Profit pending"}
          </p>
        )}
        {notice && <p role="status">{notice}</p>}
        <div className="flex flex-wrap gap-2">
          {missing > 0 && (
            <SheetTrigger asChild>
              <Button size="sm" onClick={() => showHistory(false)}>
                Update missing cost
              </Button>
            </SheetTrigger>
          )}
          {finance && (
            <SheetTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                onClick={() => showHistory(true)}
              >
                Cost history
              </Button>
            </SheetTrigger>
          )}
        </div>
      </div>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetTitle>
          {history ? "Cost history" : "Update missing cost"}
        </SheetTitle>
        <SheetDescription>
          Current dashboard filters · Dates in IST · Amounts in INR
        </SheetDescription>
        {open && (
          <Editor
            {...props}
            history={history}
            saving={saving}
            save={save}
            done={(count) => {
              setNotice("Cost saved for " + count + " order(s).");
              toggle(false);
            }}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function Editor({
  params,
  history,
  saving,
  save,
  done,

  cost,
  missing,
}: Props & {
  history: boolean;
  saving: boolean;
  save: (v: boolean) => void;
  done: (count: number) => void;
}) {
  const client = useQueryClient();
  const path = "/api/admin/business/costs?" + params;
  const query = useQuery({
    queryKey: ["costs", params],
    queryFn: () => apiRequest<Data>(path),
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const [values, set] = useState<Record<string, string>>({});
  const [rates, rate] = useState<Record<string, string>>({});
  const [bulk, fill] = useState<Record<string, string>>({});
  const [reason, explain] = useState("");
  const [zero, confirm] = useState(false);
  const [preview, review] = useState(false);
  const [error, fail] = useState("");
  if (query.isError)
    return <p role="alert">Unable to load costs. Reopen to retry.</p>;
  if (!query.data) return <p>Loading…</p>;
  if (history)
    return (
      <div className="mt-5 space-y-3">
        {query.data.history.length === 0 && (
          <p>No corrections for these filters.</p>
        )}
        {query.data.history.map((h) => (
          <div
            key={h.key}
            className="rounded-xl border p-4 text-sm break-words"
          >
            <strong>
              {h.service} · {h.plan} · {cash(h.paise)}
              {h.marginRate != null ? " · GST rate " + h.marginRate + "%" : ""}
            </strong>
            <p>{h.reference} · Previously missing</p>
            <p>{h.reason}</p>
            <p className="text-muted-foreground">
              {date(h.at)} · {h.admin}
            </p>
          </div>
        ))}
      </div>
    );
  const rows = query.data.missing;
  const groups = new Map<string, Order[]>();
  for (const row of rows) {
    const id = JSON.stringify([row.code, row.planKey || row.key, row.plan]);
    groups.set(id, [...(groups.get(id) ?? []), row]);
  }
  const items = rows
    .filter((r) => values[r.key])
    .map((r) => ({
      ...r,
      paise: amount(values[r.key]!),
      marginRate: rates[r.key] ? Number(rates[r.key]) : undefined,
    }));
  const total = items.reduce((sum, i) => sum + i.paise, 0);

  const hasZero = items.some((i) => i.paise === 0);
  const valid =
    items.length > 0 &&
    items.length <= 100 &&
    items.every(
      (i) => i.paise >= 0 && (!i.custom || validRate(i.marginRate ?? NaN)),
    ) &&
    reason.trim().length >= 3 &&
    (!hasZero || zero);
  async function submit() {
    if (!valid || saving) return;
    save(true);
    fail("");
    try {
      const result = await apiRequest<{ count: number }>(path, {
        method: "POST",
        body: {
          items: items.map(
            ({ key, reference, planKey, paise, marginRate }) => ({
              marginRate,
              key,
              reference,
              planKey,
              paise,
            }),
          ),
          reason,
          confirmZero: zero,
        },
      });
      await Promise.all(
        ["business", "payments"].map((key) =>
          client.invalidateQueries({ queryKey: [key] }),
        ),
      );
      done(result.count);
    } catch (e) {
      fail(e instanceof Error ? e.message : "Could not save corrections.");
    } finally {
      save(false);
    }
  }
  return (
    <div className="mt-5 space-y-4 text-sm">
      {preview ? (
        <>
          <h3 className="font-bold">Review {items.length} corrections</h3>
          {items.map((r) => (
            <div key={r.key} className="break-words border-b py-2">
              <strong>
                {r.reference} · {cash(r.paise)}
                {r.custom && r.marginRate != null
                  ? " · Estimated gross profit " +
                    cash(realisedMargin(r.amount, r.paise, r.marginRate))
                  : ""}
              </strong>
              <p>
                {r.service} · {r.plan} · {date(r.orderedAt)}
              </p>
            </div>
          ))}
          <p>Source · {reason}</p>
          <div className="space-y-1 rounded-xl bg-muted p-4">
            <p>Added cost · {cash(total)}</p>
            <p>Recorded subtotal · {cash(cost + total)}</p>
            {missing === items.length && rows.length === missing ? (
              <>
                <strong>Profit will be recalculated after saving.</strong>
              </>
            ) : (
              <p>Profit stays pending until all costs are recorded.</p>
            )}
          </div>
          <p>
            This records a permanent correction. The original transaction stays
            unchanged.
          </p>
        </>
      ) : (
        <>
          <p>
            Use the supplier cost at the time of sale. Leave unknown costs
            blank. Save up to 100 orders at a time.
          </p>
          {[...groups].map(([id, list]) => (
            <section key={id} className="rounded-xl border p-4">
              <h3 className="font-semibold">
                {list[0]!.service} · {list[0]!.plan} ({list.length})
              </h3>
              {list.length > 1 && (
                <div className="my-3 flex flex-wrap gap-2">
                  <input
                    className={field}
                    aria-label="Cost per order"
                    placeholder="₹ per order"
                    inputMode="decimal"
                    value={bulk[id] ?? ""}
                    onChange={(e) => fill({ ...bulk, [id]: e.target.value })}
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={amount(bulk[id] ?? "") < 0}
                    onClick={() => {
                      set({
                        ...values,
                        ...Object.fromEntries(
                          list
                            .filter((r) => !values[r.key])
                            .slice(0, 100)
                            .map((r) => [r.key, bulk[id]!]),
                        ),
                      });
                      confirm(false);
                    }}
                  >
                    Fill blank costs
                  </Button>
                </div>
              )}
              {list.map((r) => (
                <div
                  key={r.key}
                  className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3"
                >
                  <span className="min-w-0 break-all">
                    {r.reference}
                    <small className="block text-muted-foreground">
                      {date(r.orderedAt)} · Price {cash(r.price)}
                    </small>
                  </span>
                  {r.custom && (
                    <label>
                      GST on margin (%)
                      <input
                        className={field + " w-24"}
                        type="number"
                        min="0"
                        max="100"
                        step=".01"
                        value={rates[r.key] ?? ""}
                        onChange={(e) =>
                          rate({ ...rates, [r.key]: e.target.value })
                        }
                      />
                    </label>
                  )}
                  <input
                    className={field + " w-32"}
                    aria-label={"Cost for " + r.reference}
                    placeholder="Cost ₹"
                    inputMode="decimal"
                    value={values[r.key] ?? ""}
                    onChange={(e) => {
                      set({ ...values, [r.key]: e.target.value });
                      confirm(false);
                    }}
                  />
                </div>
              ))}
            </section>
          ))}
          <label className="block">
            Reason or invoice reference
            <input
              className={field + " mt-1 w-full"}
              maxLength={300}
              value={reason}
              onChange={(e) => explain(e.target.value)}
              placeholder="Supplier invoice number"
            />
          </label>
          {hasZero && (
            <label className="flex gap-2">
              <input
                type="checkbox"
                checked={zero}
                onChange={(e) => confirm(e.target.checked)}
              />
              I verified every ₹0 cost against the original records.
            </label>
          )}
          {items.some((i) => i.paise < 0) && (
            <p role="alert">
              Use a non-negative amount up to ₹10 crore with at most two decimal
              places.
            </p>
          )}
          {items.length > 100 && (
            <p role="alert">Narrow the date range or select fewer orders.</p>
          )}
        </>
      )}
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {preview ? (
          <>
            <Button
              variant="outline"
              disabled={saving}
              onClick={() => review(false)}
            >
              Back
            </Button>
            <Button disabled={saving || !valid} onClick={submit}>
              {saving ? "Saving…" : "Save & recalculate"}
            </Button>
          </>
        ) : (
          <Button disabled={!valid} onClick={() => review(true)}>
            Preview ({items.length})
          </Button>
        )}
      </div>
    </div>
  );
}
