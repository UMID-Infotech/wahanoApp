import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  BadgeIndianRupee,
  Wallet,
  MessagesSquare,
  History,
  Calculator,
  Clock3,
} from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { apiRequest } from "@/shared/api/api";
import { getUsers, type AdminUser } from "@/shared/api/userService";
import {
  ConfirmAction,
  PagedList,
} from "@/features/admin/components/AdminControls";
import { stamp, select } from "@/features/admin/accessFormat";
export const Route = createFileRoute("/admin/business-rules")({
  component: BusinessRules,
});
const base = "/api/admin/business-rules";
const tabs = {
  commission: "Commission",
  wallet: "Wallet",
  review: "Review & rating",
  history: "Change history",
};
const icons = {
  commission: BadgeIndianRupee,
  wallet: Wallet,
  review: MessagesSquare,
  history: History,
};
type Tab = keyof typeof tabs;
type Scope = Exclude<Tab, "history">;
type Values = Record<string, number | boolean>;
type Row = {
  scope: Scope;
  serviceCode: string;
  version: number;
  by?: { name: string };
  createdAt?: string;
  effectiveAt: string;
  values: Values;
  previous?: Values;
};
type Data = {
  services: { code: string; name: string }[];
  defaults: Record<Scope, Values>;
  commonTarget?: number | null;
  nextTarget?: number | null;
  history: Row[];
  version: number;
  now: string;
  grants: {
    _id: string;
    driver?: { _id: string; name: string };
    assignedBy?: { name: string };
    kind: string;
    allocated: number;
    used: number;
    createdAt: string;
  }[];
};
const labels: Record<string, string> = {
  agentPaise: "Agent per sale (₹)",
  franchisePaise: "Franchise per sale (₹)",
  target: "Franchise monthly target (all services)",
  aboveTargetPaise: "Franchise after target (₹)",
  spendPaise: "Eligible spend (₹)",
  coins: "Coins earned",
  coinPaise: "Value per coin (₹)",
  unlockMonths: "Unlock after (months)",
  minCoins: "Minimum coins to redeem",
  maxPercent: "Maximum redemption (%)",
  expiryMonths: "Expiry after unlock (months)",
  autoRedeem: "Automatic redemption",
  dailyReviews: "Daily reviews per driver",
  perRide: "Reviews per ride",
  visibilityMinutes: "Visibility delay (minutes)",
  trialRides: "Default trial rides",
};
const factor = (k: string) => (k.endsWith("Paise") ? 100 : 1);
const cash = (p: number) =>
  "₹" + (p / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const show = (k: string, v: Values[string] | undefined) =>
  v === undefined
    ? "—"
    : typeof v === "boolean"
      ? v
        ? "On"
        : "Off"
      : factor(k) === 100
        ? cash(v)
        : k === "expiryMonths" && !v
          ? "Never"
          : v;
const card = "min-w-0 space-y-5 rounded-2xl border bg-surface p-5 shadow-sm";
function BusinessRules() {
  const [tab, setTab] = useState<Tab>("commission"),
    [code, setCode] = useState(""),
    [data, setData] = useState<Data>(),
    [message, setMessage] = useState(""),
    [error, setError] = useState("");
  async function load() {
    const d = await apiRequest<Data>(base);
    setData(d);
    setCode(
      (c) =>
        c ||
        d.services.find((s) => s.code === "SAFAR_SURAKSHA")?.code ||
        d.services[0]?.code ||
        "",
    );
  }
  useEffect(() => {
    void load().catch((e) => setError(e.message));
  }, []);
  async function saved(text: string) {
    setMessage(text);
    await load();
  }
  return (
    <div className="min-w-0 space-y-5">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Business rules</h1>
        <p className="mt-1 text-sm text-copy-600">
          Manage rates and limits for future purchases. All dates use Indian
          Standard Time.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(tabs) as Tab[]).map((k) => {
          const Icon = icons[k];
          return (
            <Button
              key={k}
              aria-pressed={tab === k}
              variant={tab === k ? "default" : "outline"}
              onClick={() => {
                setTab(k);
                setMessage("");
              }}
            >
              <Icon />
              {tabs[k]}
            </Button>
          );
        })}
      </div>
      {message && (
        <p
          role="status"
          className="rounded-xl bg-success-50 p-3 text-sm text-success-800"
        >
          {message}
        </p>
      )}
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p>Loading rules…</p>
      ) : tab === "history" ? (
        <Changes data={data} />
      ) : (
        <>
          {tab === "commission" && (
            <label className="flex flex-wrap items-center gap-3 text-sm font-medium">
              Service
              <select
                className={select + " max-w-full"}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setMessage("");
                }}
              >
                {data.services.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Editor
            key={tab + code + data.version}
            data={data}
            scope={tab}
            code={tab === "commission" ? code : ""}
            saved={saved}
          />
          {tab === "review" && <Trials data={data} saved={saved} />}
        </>
      )}
    </div>
  );
}
function Editor({
  data,
  scope,
  code,
  saved,
}: {
  data: Data;
  scope: Scope;
  code: string;
  saved: (s: string) => Promise<void>;
}) {
  const reviewCommission = scope === "commission" && code === "REVIEW_RATING";
  const rows = data.history
    .filter(
      (r) =>
        r.scope === scope &&
        (((scope !== "commission" || code === "SAFAR_SURAKSHA") &&
          !r.serviceCode) ||
          r.serviceCode === code),
    )
    .sort(
      (a, b) =>
        Date.parse(b.effectiveAt) - Date.parse(a.effectiveAt) ||
        b.version - a.version,
    );
  const active = rows.find((r) => r.effectiveAt <= data.now),
    future = rows.find((r) => r.effectiveAt > data.now);
  const [timing, setTiming] = useState("now"),
    [busy, setBusy] = useState(false),
    [confirm, setConfirm] = useState(false),
    [error, setError] = useState("");
  const unconfigured = !active;
  const initial: Values = {
    ...active?.values,
    ...(scope === "commission" && data.commonTarget
      ? { target: data.commonTarget }
      : {}),
  };
  const emptyDraft = Object.fromEntries(
    Object.keys(data.defaults[scope]).map((key) => [key, ""]),
  );
  const fields = (values: Values) =>
    Object.fromEntries(
      Object.entries(values).map(([k, v]) => [
        k,
        String(typeof v === "boolean" ? v : v / factor(k)),
      ]),
    );
  const [draft, setDraft] = useState<Record<string, string>>({
    ...emptyDraft,
    ...fields(initial),
  });
  const values = Object.fromEntries(
    Object.entries(draft).map(([key, value]) => [
      key,
      key === "autoRedeem"
        ? value === ""
          ? null
          : value === "true"
        : value === ""
          ? null
          : factor(key) === 100
            ? Math.round(Number(value) * 100)
            : Number(value),
    ]),
  );
  const scheduled: Values = {
    ...(future?.values ?? initial),
    ...(scope === "commission" && data.nextTarget
      ? { target: data.nextTarget }
      : {}),
  };
  const original = timing === "next" ? scheduled : initial;
  const changes = Object.keys(values).filter((k) => original[k] !== values[k]);
  const description = changes
    .map(
      (k) =>
        labels[k] +
        " · " +
        show(k, original[k]) +
        " → " +
        show(k, values[k] ?? undefined),
    )
    .join(" | ");
  async function submit() {
    setBusy(true);
    setError("");
    try {
      await apiRequest(base, {
        method: "PUT",
        body: {
          version: data.version,
          scope,
          serviceCode: code,
          timing,
          values,
        },
      });
      await saved(
        timing === "now"
          ? "New rules are active."
          : "Rules scheduled for the first of next month, 12:00 AM IST.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1.55fr_1fr]">
      <form
        className={card}
        onSubmit={(e) => {
          e.preventDefault();
          setConfirm(true);
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{tabs[scope]} rules</h2>
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">
            {unconfigured
              ? "Not configured"
              : "Active · v" + (active?.version ?? 0)}
          </span>
        </div>
        <p className="text-sm text-copy-600">
          {scope === "commission"
            ? "Rates apply to the selected service. The target applies across all services and resets on the 1st (IST). Only verified paid partner referrals with a configured rule count. The higher rate starts after the target. Agent rates stay flat."
            : scope === "wallet"
              ? "Shared across all services. Enter 0 for no minimum or no expiry."
              : "These settings apply when the review service is enabled."}
        </p>
        {reviewCommission && (
          <p className="text-sm text-copy-600">
            Review subscription rates are independent of Safar Suraksha. Saving
            a rule does not issue a payout. Passenger ratings never earn
            commission.
          </p>
        )}
        {future && (
          <div className="rounded-lg bg-warning-50 p-3 text-sm text-warning-800">
            Version {future.version} takes effect on {stamp(future.effectiveAt)}
            . Choose next month to edit that scheduled version.
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.keys(data.defaults[scope]).map((k) => (
            <label key={k} className="grid gap-2 text-sm font-medium">
              {labels[k]}
              {k === "autoRedeem" ? (
                <select
                  value={draft[k]}
                  className={select}
                  onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="true">Enabled</option>
                  <option value="false">Disabled</option>
                </select>
              ) : (
                <Input
                  required
                  type="number"
                  min={
                    [
                      "agentPaise",
                      "franchisePaise",
                      "aboveTargetPaise",
                      "minCoins",
                      "expiryMonths",
                      "visibilityMinutes",
                      "trialRides",
                      "unlockMonths",
                    ].includes(k)
                      ? 0
                      : k === "coinPaise" || k === "spendPaise"
                        ? 0.01
                        : 1
                  }
                  max={k === "maxPercent" ? 100 : undefined}
                  step={1 / factor(k)}
                  value={draft[k]}
                  onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
                />
              )}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <label className="flex flex-wrap items-center gap-2 text-sm">
            <Clock3 className="size-4" />
            Effective
            <select
              className={select}
              value={timing}
              onChange={(e) => {
                const v = e.target.value;
                if (future || scope === "commission")
                  setDraft({
                    ...emptyDraft,
                    ...fields(v === "next" ? scheduled : initial),
                  });
                setTiming(v);
              }}
            >
              <option value="now">Immediately</option>
              <option value="next">Next month</option>
            </select>
          </label>
          <Button
            disabled={
              busy ||
              Object.values(draft).includes("") ||
              !changes.length ||
              (scope === "commission" && !code)
            }
          >
            Save rules
          </Button>
        </div>
        {error && (
          <p role="alert" className="text-sm text-danger-700">
            {error}
          </p>
        )}
        {confirm && (
          <ConfirmAction
            title={
              timing === "now"
                ? "Apply rules immediately?"
                : "Schedule for next month?"
            }
            description={description}
            action="Confirm"
            close={() => setConfirm(false)}
            confirm={() => {
              setConfirm(false);
              void submit();
            }}
          />
        )}
      </form>
      {Object.values(draft).includes("") ? (
        <p className="text-sm text-muted-foreground">
          Enter all rates and the monthly target to preview commission.
        </p>
      ) : (
        <Preview scope={scope} json={JSON.stringify(values)} />
      )}
    </div>
  );
}
function Preview({ scope, json }: { scope: Scope; json: string }) {
  const [ordinal, setOrdinal] = useState("101"),
    [price, setPrice] = useState("1999"),
    [discount, setDiscount] = useState("200"),
    [available, setAvailable] = useState("0");
  const [result, setResult] = useState<{
      agent: number;
      franchise: number;
      credit: number;
      spent: number;
      remaining: number;
      unlock: string;
      expires?: string;
    }>(),
    [error, setError] = useState("");
  useEffect(() => {
    if (scope === "review") return;
    let live = true;
    const t = setTimeout(() => {
      void apiRequest<NonNullable<typeof result>>(base + "/preview", {
        method: "POST",
        body: {
          scope,
          values: JSON.parse(json),
          ordinal: Number(ordinal),
          price: Math.round(Number(price) * 100),
          discount: Math.round(Number(discount) * 100),
          available: Number(available),
        },
      })
        .then((r) => {
          if (live) {
            setResult(r);
            setError("");
          }
        })
        .catch((e) => {
          if (live) setError(e.message);
        });
    }, 220);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [scope, json, ordinal, price, discount, available]);
  const review = JSON.parse(json);
  return (
    <aside className={card}>
      <h2 className="flex items-center gap-2 font-bold">
        <Calculator className="size-5 text-primary" />
        Live preview
      </h2>
      {scope === "review" ? (
        <div className="space-y-2 text-sm">
          <p>Daily limit per driver · {review.dailyReviews}</p>
          <p>Per ride · {review.perRide}</p>
          <p>Visible after {review.visibilityMinutes} minutes</p>
          <p>Trial · {review.trialRides} rides</p>
        </div>
      ) : (
        <>
          {scope === "commission" ? (
            <label className="grid gap-2 text-sm">
              Monthly sale number
              <Input
                type="number"
                min={1}
                value={ordinal}
                onChange={(e) => setOrdinal(e.target.value)}
              />
            </label>
          ) : (
            <div className="space-y-3 text-sm">
              <label className="grid gap-1">
                Price before GST (₹)
                <Input
                  type="number"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </label>
              <label className="grid gap-1">
                Coupon discount (₹)
                <Input
                  type="number"
                  min={0}
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                />
              </label>
              <label className="grid gap-1">
                Available coins
                <Input
                  type="number"
                  min={0}
                  value={available}
                  onChange={(e) => setAvailable(e.target.value)}
                />
              </label>
            </div>
          )}
          {error ? (
            <p className="text-danger-700">{error}</p>
          ) : (
            result && (
              <div
                aria-live="polite"
                className="space-y-3 rounded-xl bg-gradient-to-br from-brand-600 to-brand-900 p-5 text-paper"
              >
                {scope === "commission" ? (
                  <>
                    <p>
                      Agent <b className="float-right">{cash(result.agent)}</b>
                    </p>
                    <p>
                      Franchise{" "}
                      <b className="float-right">{cash(result.franchise)}</b>
                    </p>
                    <p className="border-t border-paper/30 pt-3 text-xs">
                      Commission for sale #{ordinal}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xl font-bold">
                      {result.credit} coins earned
                    </p>
                    <p className="text-sm">
                      {result.spent} redeemed · {result.remaining} remaining
                    </p>
                    <p className="text-sm">Unlocks {stamp(result.unlock)}</p>
                    <p className="text-sm">
                      {result.expires
                        ? "Expires " + stamp(result.expires)
                        : "No expiry"}
                    </p>
                  </>
                )}
              </div>
            )
          )}
          <p className="text-xs text-copy-600">
            {scope === "wallet"
              ? "GST, coupon discounts and redeemed value do not earn coins. Preview only."
              : "Customer discounts do not change commission."}
          </p>
        </>
      )}
    </aside>
  );
}
function Changes({ data }: { data: Data }) {
  return (
    <section className={card}>
      <h2 className="font-bold">Rule versions</h2>
      <PagedList rows={data.history} empty="No rule changes yet.">
        {(rows) => (
          <div className="divide-y">
            {rows.map((r) => (
              <div key={r.scope + r.version} className="space-y-2 py-4 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <strong>
                    v{r.version} · {tabs[r.scope]}{" "}
                    {data.services.find((s) => s.code === r.serviceCode)
                      ?.name ?? r.serviceCode}
                  </strong>
                  <span className="text-primary">
                    {r.effectiveAt > data.now ? "Scheduled" : "Effective"}{" "}
                    {stamp(r.effectiveAt)} IST
                  </span>
                </div>
                <p className="text-xs text-copy-600">
                  {r.by?.name ?? "System"} ·{" "}
                  {stamp(r.createdAt ?? r.effectiveAt)} IST
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {Object.keys(r.values)
                    .filter((k) => r.previous?.[k] !== r.values[k])
                    .map((k) => (
                      <div className="rounded-lg bg-brand-50 p-2" key={k}>
                        {labels[k]} · {show(k, r.previous?.[k])} →{" "}
                        <b>{show(k, r.values[k])}</b>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </PagedList>
    </section>
  );
}
function Trials({
  data,
  saved,
}: {
  data: Data;
  saved: (s: string) => Promise<void>;
}) {
  const [drivers, setDrivers] = useState<AdminUser[]>([]),
    [driver, setDriver] = useState(""),
    [count, setCount] = useState("1"),
    [error, setError] = useState(""),
    [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false),
    [key, setKey] = useState(() => crypto.randomUUID());
  useEffect(() => {
    void getUsers()
      .then((users) =>
        setDrivers(
          users.filter(
            (r) => r.role === "driver" && r.status === "active" && !r.blockedAt,
          ),
        ),
      )
      .catch((e) => setError(e.message));
  }, []);
  async function grant() {
    setBusy(true);
    setError("");
    try {
      await apiRequest(base + "/trials", {
        method: "POST",
        body: { driver, allocated: Number(count), requestKey: key },
      });
      setKey(crypto.randomUUID());
      await saved("Trial rides allocated.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const items = data.grants.filter((g) => !driver || g.driver?._id === driver);
  return (
    <section className={card}>
      <h2 className="font-bold">Additional trial rides</h2>
      <p className="text-sm text-muted-foreground">
        Allocating rides enables the driver’s permanent public profile and
        registered contact number. Inform the driver before allocation.
      </p>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setConfirm(true);
        }}
      >
        <label className="grid min-w-0 flex-1 gap-2 text-sm">
          Driver
          <select
            required
            className={select + " min-w-0"}
            value={driver}
            onChange={(e) => setDriver(e.target.value)}
          >
            <option value="">Choose driver</option>
            {drivers.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} · {d.phone || d.email}
              </option>
            ))}
          </select>
        </label>
        <label className="grid w-24 gap-2 text-sm">
          Rides
          <Input
            type="number"
            required
            min={1}
            max={100000}
            value={count}
            onChange={(e) => setCount(e.target.value)}
          />
        </label>
        <Button disabled={!driver || busy}>Add rides</Button>
      </form>
      {error && <p role="alert">{error}</p>}
      {confirm && (
        <ConfirmAction
          title="Grant additional rides?"
          description={
            drivers.find((d) => d._id === driver)?.name +
            " · " +
            count +
            " extra trial rides, effective now."
          }
          action="Confirm"
          close={() => setConfirm(false)}
          confirm={() => {
            setConfirm(false);
            void grant();
          }}
        />
      )}
      <h3 className="text-sm font-semibold">Allocation history</h3>
      <PagedList key={driver} rows={items} empty="No trial allocations.">
        {(rows) => (
          <div className="divide-y">
            {rows.map((r) => (
              <div
                className="flex flex-wrap justify-between gap-2 py-3 text-sm"
                key={r._id}
              >
                <span>
                  {r.driver?.name ?? "Former driver"} · {r.kind}
                </span>
                <strong>
                  {r.used} of {r.allocated} used
                </strong>
                <span className="text-copy-600">
                  {r.assignedBy?.name ?? "System"} · {stamp(r.createdAt)} IST
                </span>
              </div>
            ))}
          </div>
        )}
      </PagedList>
    </section>
  );
}
