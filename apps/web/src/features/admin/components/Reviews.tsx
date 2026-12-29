import { useAuth } from "@/shared/context/AuthContext";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";

const base = "/api/admin/reviews";
const tabs = {
  reviews: ["pending", "verified", "rejected", "flagged"],
  rides: ["ongoing", "completed", "pending", "submitted"],
  subscriptions: [
    "pending",
    "active",
    "scheduled",
    "expired",
    "failed",
    "cancelled",
  ],
  trials: [],
};
type Person = { _id: string; name: string; phone?: string };
type Row = {
  _id: string;
  driver?: Person;
  status: string;
  createdAt: string;
  submittedAt: string;
  visibleAt?: string;
  ride?: { rideId: string };
  rideId: string;
  ratings: Record<string, number>;
  flagged: boolean;
  comment: string;
  assignedBy?: Person;
  allocated: number;
  used: number;
  kind: string;
  plan?: Person;
  terms?: { name: string };
  couponCode?: string;
  discountPercent: number;
  startsAt: string;
  endsAt: string;
  startedAt: string;
  endedAt: string;
  vehicle?: { registration: string; make: string; category: string };
  start: { address: string };
  end?: { address: string };
  durationSeconds?: number;
  feedback?: {
    status: string;
    ratings: Record<string, number>;
    comment?: string;
    submittedAt: string;
    flagged?: boolean;
  };
  payments: {
    pricePaise: number;
    discountPaise: number;
    walletPaise: number;
    taxPaise: number;
    commissionPaise: number;
    amountPaise: number;
    status: string;
    orderId: string;
    paymentId?: string;
  }[];
};
type Result = {
  drivers: Person[];
  rows: Row[];
  count: number;
  totals?: { allocated: number; used: number };
  defaultRides?: number;
  scores?: Record<string, number>;
};
type Detail = {
  passengerName: string;
  passengerMobile: string;
  status: string;
  flagged: boolean;
  internalRemarks?: string;
  __v: number;
  verifiedBy?: Person;
};
const date = (s?: string) =>
  s
    ? new Date(s).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
const field = "rounded-md border bg-card p-2 text-sm";
function Verify({ id, done }: { id: string; done: () => void }) {
  const { data, error } = useQuery({
    queryKey: ["review-detail", id],
    queryFn: () => apiRequest<Detail>(base + "/" + id),
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
  const save = useMutation({
    mutationFn: (body: unknown) =>
      apiRequest(base + "/" + id, { method: "PATCH", body }),
    onSuccess: done,
  });
  if (!data) return <p>{error?.message ?? "Loading…"}</p>;
  return (
    <form
      className="grid gap-3 rounded-lg bg-muted p-4"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        save.mutate({
          version: data.__v ?? 0,
          status: f.get("decision"),
          flagged: f.has("flag"),
          internalRemarks: f.get("remarks"),
        });
      }}
    >
      <p>
        Review moderation · {data.passengerName} · {data.passengerMobile}{" "}
        {data.verifiedBy && " · Reviewed by " + data.verifiedBy.name}
      </p>
      <select
        className={field}
        aria-label="Moderation status"
        name="decision"
        defaultValue={data.status}
      >
        {tabs.reviews.slice(0, 3).map((s) => (
          <option key={s} value={s}>
            {s === "verified"
              ? "Publish / restore"
              : s === "pending"
                ? "Hold"
                : "Reject"}
          </option>
        ))}
      </select>
      <label>
        <input name="flag" type="checkbox" defaultChecked={data.flagged} /> Flag
        as suspicious
      </label>
      <textarea
        className={field}
        maxLength={1000}
        aria-label="Internal remarks"
        placeholder="Private moderation remarks"
        name="remarks"
        defaultValue={data.internalRemarks}
      />
      {save.error && <p role="alert">{save.error.message}</p>}
      <Button disabled={save.isPending}>Save decision</Button>
    </form>
  );
}
export function Reviews() {
  const { user } = useAuth();
  const permissions = user?.reviewPermissions ?? [];
  const can = (key: string) =>
    user?.role === "admin" || permissions.includes(key);
  const sections = (Object.keys(tabs) as (keyof typeof tabs)[]).filter(can);
  if (!sections.length) return <p>No review sections assigned.</p>;
  return (
    <Operations
      key={user?.id + permissions.join()}
      sections={sections}
      can={can}
      admin={user?.role === "admin"}
    />
  );
}
function Operations({
  sections,
  can,
  admin,
}: {
  sections: (keyof typeof tabs)[];
  can: (key: string) => boolean;
  admin: boolean;
}) {
  const [section, tab] = useState<keyof typeof tabs>(sections[0]!),
    [rideId, setRideId] = useState(""),
    [driver, choose] = useState(""),
    [driverSearch, searchDriver] = useState(""),
    [status, setStatus] = useState(""),
    [rating, stars] = useState(""),
    [from, start] = useState(""),
    [to, end] = useState(""),
    [page, go] = useState(1),
    [id, open] = useState("");
  const params = new URLSearchParams({
    section,
    driver,
    driverSearch,
    status,
    rating,
    from,
    to,
    page: String(page),
    rideId: section === "rides" ? rideId.trim() : "",
  }).toString();
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["reviews", params, admin, sections],
    gcTime: 0,
    refetchInterval: section === "rides" ? 15000 : false,
    queryFn: () => apiRequest<Result>(base + "?" + params),
  });
  const grant = useMutation({
    mutationFn: () =>
      apiRequest(base + "/default-trial", { method: "POST", body: { driver } }),
    onSuccess: () => refetch(),
  });
  function reset() {
    go(1);
    open("");
    grant.reset();
  }
  return (
    <section className="space-y-5">
      <h1 className="text-2xl font-bold">Review & rating</h1>
      <div className="flex flex-wrap gap-2">
        {sections.map((k) => (
          <Button
            className="capitalize"
            key={k}
            variant={k === section ? "default" : "outline"}
            onClick={() => {
              tab(k);
              setRideId("");
              setStatus("");
              stars("");
              reset();
            }}
          >
            {k}
          </Button>
        ))}
      </div>
      <div
        className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-5"
        onChange={reset}
      >
        <div className="grid gap-2">
          <Input
            aria-label="Search driver by name or mobile number"
            placeholder="Search driver name or mobile"
            maxLength={100}
            value={driverSearch}
            onChange={(e) => {
              searchDriver(e.target.value);
              choose("");
            }}
          />
          <select
            className={field}
            aria-label="Driver"
            value={driver}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">
              {driverSearch.trim() ? "All matching drivers" : "All drivers"}
            </option>
            {data?.drivers.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name}
                {d.phone ? " · " + d.phone : ""}
              </option>
            ))}
          </select>
        </div>
        {section === "rides" && (
          <Input
            placeholder="Exact ride ID"
            aria-label="Ride ID"
            maxLength={100}
            value={rideId}
            onChange={(e) => setRideId(e.target.value)}
          />
        )}
        {section !== "trials" && (
          <select
            className={field}
            aria-label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {tabs[section].map((v) => (
              <option key={v} value={v}>
                {section === "rides" && v === "pending"
                  ? "Pending feedback"
                  : v}
              </option>
            ))}
          </select>
        )}
        {section === "reviews" && (
          <select
            className={field}
            aria-label="Overall rating"
            value={rating}
            onChange={(e) => stars(e.target.value)}
          >
            <option value="">All stars</option>
            {[5, 4, 3, 2, 1].map((v) => (
              <option key={v} value={v}>
                {v} ★
              </option>
            ))}
          </select>
        )}
        <label>
          From · IST
          <Input
            type="date"
            value={from}
            onChange={(e) => start(e.target.value)}
          />
        </label>
        <label>
          Through · IST
          <Input type="date" value={to} onChange={(e) => end(e.target.value)} />
        </label>
      </div>
      {section === "subscriptions" && driver && can("discount") && (
        <Quote key={driver} driver={driver} />
      )}
      {section === "trials" && (
        <div className="flex flex-wrap items-center gap-3">
          {can("grant") && (
            <>
              <p className="text-sm text-muted-foreground">
                Ride allocation enables the driver’s permanent public profile
                and registered contact number. Inform the driver before
                allocation.
              </p>
              <Button
                disabled={!driver || grant.isPending}
                onClick={() => grant.mutate()}
              >
                Grant default trial ({data?.defaultRides ?? 0})
              </Button>
              {admin ? (
                <a href="/wahano/admin/business-rules" className="underline">
                  Allocate extra rides
                </a>
              ) : (
                <Extend
                  key={driver}
                  driver={driver}
                  done={() => void refetch()}
                />
              )}
            </>
          )}
          {grant.error?.message}
          {grant.isSuccess && "Trial granted"}
          {data?.totals && (
            <span>
              {data.totals.allocated - data.totals.used} rides remaining across
              listed grants
            </span>
          )}
        </div>
      )}
      {data?.scores && (
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-6">
          {Object.entries(data.scores)
            .filter(([k]) => k !== "_id")
            .map(([k, v]) => (
              <div key={k} className="rounded-xl border bg-card p-3 capitalize">
                {k}
                <p className="font-bold">{v?.toFixed(2)} ★</p>
              </div>
            ))}
        </div>
      )}
      {isPending ? (
        "Loading…"
      ) : error ? (
        <Button onClick={() => refetch()}>{error.message} · Retry</Button>
      ) : (
        <p>
          {data?.count} records · Page {page}
        </p>
      )}
      {data?.rows.map((r) => (
        <article
          key={r._id}
          className="space-y-2 rounded-xl border bg-card p-4 text-sm break-words"
        >
          <h2 className="font-semibold">
            {r.driver?.name ?? "Unavailable driver"} ·{" "}
            {section === "reviews" && r.status === "verified" && !r.flagged
              ? r.visibleAt && +new Date(r.visibleAt) > Date.now()
                ? "Scheduled"
                : "Published"
              : (r.status ?? r.kind)}{" "}
            {r.flagged && " · Flagged"}
          </h2>
          {section === "reviews" ? (
            <>
              <p>
                {r.ride?.rideId} · {date(r.submittedAt)}
              </p>
              <p>
                {Object.entries(r.ratings)
                  .map(([k, v]) => k + " " + v + " ★")
                  .join(" · ")}
              </p>
              <p>{r.comment}</p>
              {can("moderate") && (
                <Button
                  variant="outline"
                  onClick={() => open(id === r._id ? "" : r._id)}
                >
                  {id === r._id ? "Close" : "Moderate review"}
                </Button>
              )}
              {can("moderate") && id === r._id && (
                <Verify
                  id={id}
                  done={() => {
                    open("");
                    void refetch();
                  }}
                />
              )}
            </>
          ) : section === "rides" ? (
            <>
              <p>
                {r.rideId} ·{" "}
                {r.vehicle
                  ? [r.vehicle.make, r.vehicle.category, r.vehicle.registration]
                      .filter(Boolean)
                      .join(" · ")
                  : "Vehicle not linked"}{" "}
                ·{" "}
                {r.feedback
                  ? r.feedback.status +
                    " · " +
                    r.feedback.ratings["overall"] +
                    " ★"
                  : r.status === "completed"
                    ? "Pending feedback"
                    : "In progress"}
              </p>
              <p>
                {r.start.address} · {date(r.startedAt)} → {r.end?.address} ·{" "}
                {date(r.endedAt)}{" "}
                {r.durationSeconds != null && r.durationSeconds + " s"}
              </p>
              {r.feedback && (
                <details>
                  <summary className="cursor-pointer font-medium">
                    Passenger feedback · {date(r.feedback.submittedAt)}{" "}
                    {r.feedback.flagged ? "· Flagged" : ""}
                  </summary>
                  <p>
                    {Object.entries(r.feedback.ratings)
                      .map(([k, v]) => k + " " + v + " ★")
                      .join(" · ")}
                  </p>
                  <p>{r.feedback.comment}</p>
                </details>
              )}
            </>
          ) : section === "subscriptions" ? (
            <>
              <p>
                {r.terms?.name ?? r.plan?.name} · {date(r.startsAt)} →{" "}
                {date(r.endsAt)} ·{" "}
                {r.couponCode
                  ? "Coupon " + r.couponCode
                  : r.discountPercent + "% discount"}
              </p>
              {r.payments.map((p) => (
                <p key={p.orderId}>
                  {p.status} · ₹{(p.amountPaise / 100).toFixed(2)} · {p.orderId}{" "}
                  {p.paymentId}
                  {p.pricePaise != null && (
                    <span className="block text-muted-foreground">
                      Plan ₹{(p.pricePaise / 100).toFixed(2)} · Discount ₹
                      {(p.discountPaise / 100).toFixed(2)} · Wallet ₹
                      {(p.walletPaise / 100).toFixed(2)} · GST ₹
                      {(p.taxPaise / 100).toFixed(2)} · Commission ₹
                      {(p.commissionPaise / 100).toFixed(2)}
                    </span>
                  )}
                </p>
              ))}
            </>
          ) : (
            <>
              <p>
                Allocated {r.allocated} · Used {r.used} · Remaining{" "}
                {r.allocated - r.used}
              </p>
              <p>
                {r.assignedBy?.name ?? "System"} · {date(r.createdAt)}
              </p>
            </>
          )}
        </article>
      ))}
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={page === 1}
          onClick={() => go(page - 1)}
        >
          Previous
        </Button>
        <Button
          disabled={page * 25 >= (data?.count ?? 0)}
          onClick={() => go(page + 1)}
        >
          Next
        </Button>
      </div>
    </section>
  );
}
function Quote({ driver }: { driver: string }) {
  const path = base + "/quotes/" + driver;
  const { data, refetch, error } = useQuery({
    queryKey: ["review-offer", driver],
    queryFn: () =>
      apiRequest<{ percent: number; plans: (Person & { days: number })[] }>(
        path,
      ),
  });
  const preview = useMutation({
    mutationFn: (f: FormData) =>
      apiRequest<Record<string, number>>(
        path +
          "/" +
          f.get("plan") +
          "?coupon=" +
          encodeURIComponent(String(f.get("coupon") ?? "")),
      ),
  });
  const save = useMutation({
    mutationFn: (percent: number) =>
      apiRequest(path, { method: "PUT", body: { percent } }),
    onSuccess: () => {
      preview.reset();
      return refetch();
    },
  });
  if (!data) return <p>{error?.message ?? "Loading…"}</p>;
  return (
    <section className="space-y-3 rounded-xl border bg-card p-4">
      <h2 className="font-semibold">Driver discount and renewal estimate</h2>
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate(Number(new FormData(e.currentTarget).get("percent")));
        }}
      >
        <label>
          Driver discount (%)
          <Input
            type="number"
            name="percent"
            min={0}
            max={100}
            defaultValue={data.percent}
            required
          />
        </label>
        <Button disabled={save.isPending}>Save discount</Button>
        <span>Current discount · {data.percent}%</span>
        {save.error?.message}
      </form>
      <form
        className="flex flex-wrap gap-3"
        onChange={() => preview.reset()}
        onSubmit={(e) => {
          e.preventDefault();
          preview.mutate(new FormData(e.currentTarget));
        }}
      >
        <select className={field} name="plan" aria-label="Plan" required>
          <option value="">Select plan</option>
          {data.plans.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} · {p.days} days
            </option>
          ))}
        </select>
        <Input
          className="max-w-48"
          placeholder="Optional coupon"
          name="coupon"
        />
        <Button
          variant="outline"
          disabled={save.isPending || preview.isPending}
        >
          Preview total
        </Button>
      </form>
      {preview.error?.message}
      {preview.data && (
        <p>
          {Object.entries({
            price: "Plan",
            reduction: "Discount",
            walletPaise: "Wallet",
            tax: "GST",
            total: "Payable",
          })
            .map(
              ([k, v]) => v + " ₹" + ((preview.data[k] ?? 0) / 100).toFixed(2),
            )
            .join(" · ")}
        </p>
      )}
      <p className="text-sm text-muted-foreground">
        The higher discount applies. A tie keeps the driver discount. Estimate
        only. No payment or renewal is created.
      </p>
    </section>
  );
}

function Extend({ driver, done }: { driver: string; done: () => void }) {
  const [key, setKey] = useState(() => crypto.randomUUID());
  const add = useMutation({
    mutationFn: (allocated: number) =>
      apiRequest("/api/admin/business-rules/trials", {
        method: "POST",
        body: { driver, allocated, requestKey: key },
      }),
    onSuccess: () => {
      setKey(crypto.randomUUID());
      done();
    },
  });
  return (
    <form
      className="flex flex-wrap gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        add.mutate(Number(new FormData(e.currentTarget).get("allocated")));
      }}
    >
      <Input
        name="allocated"
        type="number"
        required
        min={1}
        max={100000}
        className="w-36"
        aria-label="Extra rides"
        placeholder="Extra rides"
      />
      <Button disabled={!driver || add.isPending} variant="outline">
        Allocate extra rides
      </Button>
      <span role="status">
        {add.error?.message ?? (add.isSuccess ? "Allocated" : "")}
      </span>
    </form>
  );
}
