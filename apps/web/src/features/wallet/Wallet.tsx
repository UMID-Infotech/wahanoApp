import { useScope } from "@/features/admin/scope";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Coins,
  LockKeyhole,
  CalendarClock,
  ArrowRight,
  WalletCards,
} from "lucide-react";
import { apiRequest } from "@/shared/api/api";
import { useAuth } from "@/shared/context/AuthContext";
import { Button } from "@/shared/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/shared/components/ui/sheet";
import {
  AdminSearch,
  PagedList,
} from "@/features/admin/components/AdminControls";
import { stamp, select } from "@/features/admin/accessFormat";

type Account = {
  id: string;
  name: string;
  phone?: string;
  earned: number;
  redeemed: number;
  available: number;
  locked: number;
  reserved: number;
  unused: number;
  value: number;
  next?: string;
  expired: number;
};
type Rules = {
  coinPaise: number;
  spendPaise: number;
  coins: number;
  unlockMonths: number;
  autoRedeem: boolean;
  expiryMonths: number;
  minCoins: number;
  maxPercent: number;
};
type Purchase = {
  id: string;
  service?: string;
  purchase?: string;
  status: string;
  unlockAt?: string;
};
type Entry = Purchase & {
  kind: "credit" | "redeem";
  at: string;
  coins: number;
  value: number;
};
type Batch = Purchase & {
  issued: number;
  remaining: number;
  expiresAt?: string;
};
const money = (paise: number) =>
  (paise / 100).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
const n = (value: number) => value.toLocaleString("en-IN");
const box = "rounded-xl border bg-surface p-4 shadow-sm";
const number = "text-xl font-bold tracking-tight tabular-nums";
const base = "/api/admin/wallets";
function Stats({ items }: { items: Record<string, string> }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {Object.entries(items).map(([label, value]) => (
        <div key={label} className={box + " min-w-0 break-words"}>
          <p className="text-xs text-copy-600">{label}</p>
          <p className={number + " mt-2"}>{value}</p>
        </div>
      ))}
    </div>
  );
}
export function Directory() {
  const scope = useScope();
  const { data, error, refetch } = useQuery({
    queryKey: ["admin-wallets", scope.id],
    queryFn: () =>
      apiRequest<{ accounts: Account[]; rules: Rules }>(
        base + "?serviceId=" + scope.id,
      ),
    gcTime: 0,
    refetchInterval: 60000,
  });
  const [q, search] = useState(""),
    [filter, set] = useState(""),
    [driver, open] = useState<Account | null>(null);
  if (error)
    return (
      <p role="alert">
        {error.message} <Button onClick={() => void refetch()}>Retry</Button>
      </p>
    );
  if (!data) return <p>Loading wallets…</p>;
  const rows = data.accounts.filter(
    (a) =>
      [a.name, a.phone]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()) &&
      (!filter ||
        (filter === "available"
          ? a.available
          : filter === "locked"
            ? a.locked
            : filter === "reserved"
              ? a.reserved
              : !a.unused)),
  );
  const sum = (
    key: "unused" | "available" | "earned" | "locked" | "redeemed" | "reserved",
  ) => rows.reduce((t, r) => t + r[key], 0);
  return (
    <div className="min-w-0 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Driver wallets</h1>
          <p className="text-sm text-copy-600">
            Balances and rewards for matching drivers · 1 coin ={" "}
            {money(data.rules.coinPaise)}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/admin/business-rules">
            Business rules <ArrowRight />
          </Link>
        </Button>
      </header>
      {scope.id && (
        <p>
          Coins earned and outstanding are grouped by issuing service.
          Redemptions use the spending service. Account-wide reservations are
          excluded.
        </p>
      )}
      <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
        <div className="flex flex-col justify-between gap-4 rounded-xl bg-primary p-5 text-primary-foreground shadow-sm">
          <div className="flex items-center gap-2 text-sm">
            <WalletCards />
            Outstanding wallet value
          </div>
          <strong className="text-3xl break-words">
            {money(sum("unused") * data.rules.coinPaise)}
          </strong>
          <p className="text-sm">{n(sum("unused"))} unused coins</p>
        </div>
        <Stats
          items={{
            "Total wallets": n(rows.length),
            "Coins issued": n(sum("earned")),
            Redeemed: n(sum("redeemed")),
            Locked: n(sum("locked")),
            Available: n(sum("available")),
            "In checkout": n(sum("reserved")),
          }}
        />
      </div>
      <section className={box + " space-y-4"}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <AdminSearch
            value={q}
            onChange={search}
            placeholder="Driver name or mobile"
          />
          <select
            className={select}
            aria-label="Balance filter"
            value={filter}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">All balances</option>
            <option value="available">Available coins</option>
            <option value="locked">Locked coins</option>
            <option value="reserved">In checkout</option>
            <option value="empty">Zero balance</option>
          </select>
          <Button
            variant="outline"
            onClick={() => {
              search("");
              set("");
            }}
          >
            Reset filters
          </Button>
        </div>
        <PagedList
          rows={rows}
          key={q + ":" + filter}
          empty="No matching wallets."
        >
          {(items) => (
            <div className="divide-y">
              <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_1fr_1.5fr_7rem] gap-2 rounded-lg bg-muted p-3 text-xs font-semibold lg:grid">
                {[
                  "Driver",
                  "Unused",
                  "Locked",
                  "Available",
                  "Value",
                  "Next unlock",
                  "Details",
                ].map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </div>
              {items.map((a) => (
                <div
                  key={a.id}
                  className="grid grid-cols-2 items-center gap-2 py-3 text-sm tabular-nums lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_1.5fr_7rem] lg:px-3"
                >
                  <div className="col-span-2 min-w-0 break-words lg:col-span-1">
                    <strong>{a.name}</strong>
                    <p className="text-xs text-copy-600">{a.phone}</p>
                  </div>
                  {Object.entries({
                    Unused: n(a.unused),
                    Locked: n(a.locked),
                    Available: n(a.available),
                    Value: money(a.value),
                    "Next unlock": stamp(a.next),
                  }).map(([k, v]) => (
                    <span key={k} className="break-words">
                      <small className="block text-copy-500 lg:hidden">
                        {k}
                      </small>
                      {v}
                    </span>
                  ))}
                  <Button variant="outline" size="sm" onClick={() => open(a)}>
                    View wallet
                  </Button>
                </div>
              ))}
            </div>
          )}
        </PagedList>
      </section>
      {driver && (
        <Sheet
          open
          onOpenChange={(v) => {
            if (!v) open(null);
          }}
        >
          <SheetContent className="w-full overflow-y-auto sm:max-w-3xl">
            <SheetHeader>
              <SheetTitle>{driver.name}</SheetTitle>
              <SheetDescription>
                Driver wallet · {driver.phone}
              </SheetDescription>
            </SheetHeader>
            <WalletView id={driver.id} />
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}

export function WalletView({ id }: { id?: string }) {
  const { user } = useAuth();
  const scope = useScope();
  const [tab, choose] = useState("history");
  const { data, error, refetch } = useQuery({
    queryKey: ["wallet-detail", user?.id, id, scope.id],
    queryFn: () =>
      apiRequest<{
        account: Account;
        rules: Rules;
        batches: Batch[];
        entries: Entry[];
      }>(
        id ? base + "/" + id + "?serviceId=" + scope.id : "/api/driver/wallet",
      ),
    gcTime: 0,
    refetchInterval: 60000,
  });
  if (error)
    return (
      <p role="alert">
        {error.message} <Button onClick={() => void refetch()}>Retry</Button>
      </p>
    );
  if (!data) return <p>Loading wallet…</p>;
  const { account: a, rules: r, batches, entries } = data;
  const upcoming = batches.filter((b) => b.status === "Locked");
  return (
    <div className="mx-auto mt-4 max-w-5xl space-y-4">
      {!id && <h1 className="text-2xl font-bold">My Wallet</h1>}
      <section className="flex flex-wrap items-center justify-between gap-5 rounded-xl bg-primary p-5 text-primary-foreground">
        <div>
          <div className="flex items-center gap-2 text-sm">
            <Coins size={18} />
            Available to spend
          </div>
          <p className="my-2 text-3xl font-bold">{money(a.value)}</p>
          <p>{n(a.available)} coins</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="flex items-center gap-2">
            <LockKeyhole size={16} />
            {n(a.locked)} locked
          </p>
          <p className="flex items-center gap-2">
            <CalendarClock size={16} />
            {a.next ? "Next unlock · " + stamp(a.next) : "No upcoming unlocks"}
          </p>
        </div>
      </section>
      <Stats
        items={{
          "Total earned": n(a.earned),
          "Total redeemed": n(a.redeemed),
          "Unused coins": n(a.unused),
        }}
      />
      {!!a.reserved && (
        <p role="status">{a.reserved} coins reserved for checkout.</p>
      )}
      {!!a.expired && <p>{n(a.expired)} coins expired.</p>}
      <div className={box + " text-sm leading-relaxed"}>
        Earn{" "}
        <b>
          {n(r.coins)} {r.coins === 1 ? "coin" : "coins"}
        </b>{" "}
        per {money(r.spendPaise)} of the discounted price before GST. New coins
        unlock after {r.unlockMonths} months. 1 coin = {money(r.coinPaise)}.{" "}
        {r.autoRedeem
          ? "Available coins apply automatically at checkout."
          : "Automatic redemption is off."}{" "}
        {r.expiryMonths
          ? "New coins expire " + r.expiryMonths + " months after unlocking."
          : "New coins do not expire."}{" "}
        {r.minCoins > 0 && "Minimum: " + n(r.minCoins) + " coins."}{" "}
        {r.maxPercent < 100 && "Redemption limit: " + r.maxPercent + "%."}
      </div>
      <section className={box + " space-y-3"}>
        <div className="flex flex-wrap gap-2">
          {Object.entries({
            history: "Transactions",
            batches: "Purchase batches",
            upcoming: "Upcoming (" + upcoming.length + ")",
          }).map(([k, title]) => (
            <Button
              size="sm"
              key={k}
              aria-pressed={k === tab}
              variant={tab === k ? "default" : "outline"}
              onClick={() => choose(k)}
            >
              {title}
            </Button>
          ))}
        </div>
        {tab === "history" ? (
          <PagedList rows={entries} empty="No wallet transactions yet.">
            {(items) => (
              <div className="divide-y">
                {items.map((e) => (
                  <div
                    key={e.id}
                    className="flex flex-wrap justify-between gap-3 py-3 text-sm"
                  >
                    <div className="min-w-0 break-words">
                      <b>{e.service ?? "Purchase"}</b>
                      <p>
                        {e.purchase} · {stamp(e.at)}
                      </p>
                      <p className="text-xs text-copy-500">
                        Transaction · {e.id}
                      </p>
                      {e.unlockAt && (
                        <p className="text-xs">
                          {e.status} · Unlock {stamp(e.unlockAt)}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <strong
                        className={
                          e.kind === "credit"
                            ? "text-success-800"
                            : "text-copy-800"
                        }
                      >
                        {e.kind === "credit" ? "+" : "−"}
                        {n(e.coins)} coins
                      </strong>
                      <p>{money(e.value)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </PagedList>
        ) : (
          <PagedList
            key={tab}
            rows={tab === "upcoming" ? upcoming : batches}
            empty="No coin batches here."
          >
            {(items) => (
              <div className="divide-y">
                {items.map((b) => (
                  <div
                    key={b.id}
                    className="space-y-1 break-words py-3 text-sm"
                  >
                    <p>
                      <b>{b.service ?? "Purchase"}</b> · {b.purchase} ·{" "}
                      {b.status}
                    </p>
                    <p>
                      {n(b.remaining)} of {n(b.issued)} coins remaining
                    </p>
                    <p className="text-xs">
                      Unlock {stamp(b.unlockAt)}{" "}
                      {b.expiresAt && "· Expiry " + stamp(b.expiresAt)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </PagedList>
        )}
      </section>
    </div>
  );
}
