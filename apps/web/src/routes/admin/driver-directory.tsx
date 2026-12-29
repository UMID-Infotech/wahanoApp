import { useScope } from "@/features/admin/scope";
import { VerifiedBadge } from "@/features/driver/components/VerifiedBadge";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Phone, ChevronRight } from "lucide-react";
import {
  AdminSearch,
  PagedList,
  ConfirmAction,
} from "@/features/admin/components/AdminControls";
import { select, stamp } from "@/features/admin/accessFormat";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetHeader,
} from "@/shared/components/ui/sheet";
import { VerificationDetails } from "@/features/driver/components/VerificationDetails";
import {
  states,
  panel,
  type Profile,
  type DriverRow,
} from "@/features/driver/verification";
export const Route = createFileRoute("/admin/driver-directory")({
  component: Directory,
});
const base = "/api/admin/driver-directory";
function Directory() {
  const scope = useScope();
  const { data, error, refetch } = useQuery({
    queryKey: ["driver-directory", scope.code],
    queryFn: () =>
      apiRequest<{ drivers: DriverRow[] }>(base + "?service=" + scope.code),
    gcTime: 0,
    retry: false,
  });
  const [q, search] = useState(""),
    [badge, filterBadge] = useState(""),
    [filter, choose] = useState(""),
    [status, set] = useState(""),
    [id, open] = useState("");
  if (error) return <p role="alert">{error.message}</p>;
  if (!data) return <p>Loading drivers…</p>;
  const all = data.drivers;
  const account = (d: DriverRow) => (d.blocked ? "blocked" : d.status);
  const rows = all.filter(
    (d) =>
      (!badge ||
        (badge === "unverified"
          ? d.badge !== "verified"
          : badge === d.badge)) &&
      (!filter || d.verification === filter) &&
      (!status || account(d) === status) &&
      [d.name, d.phone, d.email, d.registration]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <div className="min-w-0 space-y-5">
      <header>
        <h1 className="text-2xl font-bold">Drivers</h1>
        <p className="text-sm text-copy-600">
          Verify profiles, manage accounts and check service access.
        </p>
      </header>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {Object.entries({ "": "All drivers", ...states }).map(
          ([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === filter}
              onClick={() => choose(value)}
              className={
                "rounded-xl border p-4 text-left shadow-sm " +
                (value === filter
                  ? "bg-primary text-primary-foreground"
                  : "bg-surface hover:bg-muted")
              }
            >
              <span className="text-sm">{label}</span>
              <strong className="mt-1 block text-2xl">
                {value
                  ? all.filter((d) => d.verification === value).length
                  : all.length}
              </strong>
            </button>
          ),
        )}
      </div>
      <Button
        variant="outline"
        onClick={() => {
          filterBadge("pending");
          choose("");
          set("");
          search("");
          void refetch();
        }}
      >
        Pending badge requests ·{" "}
        {all.filter((d) => d.badge === "pending").length}
      </Button>
      <div className={panel}>
        <div className="flex flex-col gap-3 md:flex-row">
          <AdminSearch
            value={q}
            onChange={search}
            placeholder="Name, mobile, email or vehicle"
          />
          <select
            aria-label="Driver badge"
            className={select}
            value={badge}
            onChange={(e) => filterBadge(e.target.value)}
          >
            <option value="">All badges</option>
            <option value="verified">Verified</option>
            <option value="unverified">Not verified</option>
            <option value="pending">Request pending</option>
            <option value="rejected">Request rejected</option>
            <option value="removed">Badge removed</option>
          </select>
          <select
            aria-label="Account status"
            className={select}
            value={status}
            onChange={(e) => set(e.target.value)}
          >
            <option value="">All accounts</option>
            {["active", "inactive", "blocked", "pending", "suspended"].map(
              (k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ),
            )}
          </select>
          <Button
            variant="outline"
            onClick={() => {
              set("");
              search("");
              choose("");
              filterBadge("");
            }}
          >
            Reset filters
          </Button>
        </div>
        <PagedList
          rows={rows}
          key={JSON.stringify([filter, status, q, badge])}
          empty="No matching drivers."
        >
          {(items) => (
            <div className="divide-y">
              <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_6rem] gap-3 rounded-md bg-muted p-3 text-xs font-medium lg:grid">
                <span>Driver</span>
                <span>Vehicle</span>
                <span>Verification</span>
                <span>Account</span>
                <span>Details</span>
              </div>
              {items.map((d) => (
                <div
                  key={d.id}
                  className="grid grid-cols-2 items-center gap-3 py-3 text-sm lg:grid-cols-[2fr_1fr_1fr_1fr_6rem] lg:px-3"
                >
                  <div className="col-span-2 min-w-0 break-words lg:col-span-1">
                    <strong>{d.name}</strong>{" "}
                    {d.badge === "verified" && <VerifiedBadge />}
                    {d.badge === "pending" && (
                      <p className="text-xs font-semibold text-info-700">
                        Badge requested · {stamp(d.badgeAt)}
                      </p>
                    )}
                    <p className="text-xs text-copy-600">
                      {d.phone} · {d.email}
                      <br />
                      {d.services?.join(" · ") || "Unassigned"}
                    </p>
                  </div>
                  <span>{d.registration || "No vehicle"}</span>
                  <span
                    className={
                      "w-fit rounded-full px-2 py-1 text-xs font-medium " +
                      (d.verification === "approved"
                        ? "bg-success-50 text-success-800"
                        : d.verification === "rejected"
                          ? "bg-danger-50 text-danger-800"
                          : "bg-info-50 text-info-800")
                    }
                  >
                    {states[d.verification]}
                  </span>
                  <span className="capitalize">{account(d)}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => open(d.id)}
                  >
                    View <ChevronRight />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </PagedList>
      </div>
      {id && (
        <Sheet
          open
          onOpenChange={(v) => {
            if (!v) open("");
          }}
        >
          <SheetContent className="w-full overflow-y-auto sm:max-w-3xl">
            <SheetHeader>
              <SheetTitle>Driver profile</SheetTitle>
              <SheetDescription>
                Full account · all services and verification history
              </SheetDescription>
            </SheetHeader>
            <Details id={id} refresh={() => void refetch()} />
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
type Detail = Profile & {
  managedProfile?: {
    photo: string | null;
    birthDate: string;
    experienceYears: number | null;
    state: string;
    city: string;
    about: string;
    vehicles: {
      id: string;
      registration: string;
      category: string;
      make: string;
      model: string;
      colour: string;
      seats: number | null;
      photos: (string | null)[];
      video: string | null;
    }[];
  } | null;
  badgeRevision: number;
  badgeHistory: { state: string; at: string; by: string; service?: string }[];
  active: boolean;
  remaining: number;
  history: {
    method: string;
    decision: string;
    at: string;
    remarks: string;
    reviewer: string;
  }[];
  purchases: {
    plan: string;
    number: string;
    amount: number;
    status: string;
    createdAt: string;
    expiresAt?: string;
  }[];
  subscriptions: {
    plan: string;
    status: string;
    startsAt: string;
    endsAt: string;
  }[];
};
function Details({ id, refresh }: { id: string; refresh: () => void }) {
  const path = base + "/" + id;
  const {
    data: p,
    error,
    refetch,
  } = useQuery({
    queryKey: ["driver-profile", id],
    queryFn: () => apiRequest<Detail>(path),
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [method, selectMethod] = useState(""),
    [remarks, write] = useState(""),
    [action, ask] = useState(""),
    [message, tell] = useState(""),
    [saving, busy] = useState(false);
  if (error) return <p role="alert">{error.message}</p>;
  if (!p) return <p>Loading details…</p>;
  const pending = ["pending", "resubmitted"].includes(p.verification);
  const changeStatus = action === "Activate" || action === "Deactivate";
  const now = Date.now();
  const safar = p.purchases.some(
    (o) =>
      o.status === "confirmed" && o.expiresAt && Date.parse(o.expiresAt) > now,
  );
  const subscribed = p.subscriptions.some(
    (s) =>
      s.status === "active" &&
      Date.parse(s.startsAt) <= now &&
      Date.parse(s.endsAt) > now,
  );
  async function save() {
    if (!p || saving) return;
    ask("");
    busy(true);
    tell("");
    try {
      await apiRequest(
        path + (changeStatus ? "/status" : "/decision"),
        changeStatus
          ? { method: "PATCH", body: { active: action === "Activate" } }
          : {
              method: "POST",
              body: {
                method,
                remarks,
                revision: p.revision,
                decision: action === "Approve" ? "approved" : "rejected",
              },
            },
      );
      tell("Driver updated.");
      write("");
      selectMethod("");
    } catch (err) {
      tell(err instanceof Error ? err.message : "Could not save.");
    } finally {
      await refetch();
      refresh();
      busy(false);
    }
  }
  return (
    <div className="mt-5 space-y-4 text-sm">
      <section className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 break-words">
            <h2 className="text-lg font-bold">
              {p.name} {p.badge === "verified" && <VerifiedBadge />}
            </h2>
            <p>{p.email}</p>
            {p.phone && (
              <a
                className="mt-1 flex items-center gap-2 text-primary"
                href={"tel:" + p.phone}
              >
                <Phone size={14} />
                {p.phone}
              </a>
            )}
          </div>
          {!p.blocked && ["inactive", "active"].includes(p.status) && (
            <Button
              disabled={saving}
              variant="outline"
              onClick={() =>
                ask(p.status === "active" ? "Deactivate" : "Activate")
              }
            >
              {p.status === "active" ? "Deactivate" : "Activate"}
            </Button>
          )}
        </div>
        <p>Account · {p.blocked ? "Blocked" : p.status}</p>
      </section>
      <BadgeControl
        key={p.badgeRevision}
        p={p}
        path={path}
        refresh={async () => {
          await refetch();
          refresh();
        }}
      />
      {p.managedProfile && (
        <section className={panel}>
          <h2 className="font-semibold">Driver-managed profile</h2>
          {p.managedProfile.photo && (
            <img
              className="size-20 rounded-full object-cover"
              src={p.managedProfile.photo}
              alt="Driver profile"
            />
          )}
          <p>
            {[p.managedProfile.city, p.managedProfile.state]
              .filter(Boolean)
              .join(", ") || "Location not provided"}
          </p>
          <p>
            Driving experience:{" "}
            {p.managedProfile.experienceYears ?? "Not provided"}
          </p>
          <p>Date of birth: {p.managedProfile.birthDate || "Not provided"}</p>
          <p>{p.managedProfile.about}</p>
          <h3 className="font-semibold">Driver-managed vehicles</h3>
          {p.managedProfile.vehicles.map((v) => (
            <div key={v.id} className="rounded-lg border p-3 space-y-2">
              <p>
                {v.registration} · {v.make} {v.model} · {v.category}
              </p>
              <p>
                {v.colour} {v.seats ? "· " + v.seats + " seats" : ""}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {v.photos
                  .filter((photo): photo is string => !!photo)
                  .map((photo, i) => (
                    <img
                      key={i}
                      src={photo}
                      className="w-full aspect-video object-cover rounded"
                      alt="Vehicle photo"
                    />
                  ))}
              </div>
              {v.video && (
                <video
                  src={v.video}
                  controls
                  preload="metadata"
                  className="w-full max-w-sm"
                />
              )}
            </div>
          ))}
          {!p.managedProfile.vehicles.length && <p>No vehicles added.</p>}
        </section>
      )}
      <VerificationDetails p={p} path={path} />
      {pending && (
        <section className={panel}>
          <h2 className="font-semibold">Manual verification</h2>
          <p className="text-xs">
            Complete the phone or video check before recording your decision.
          </p>
          <select
            aria-label="Verification method"
            className={select + " w-full"}
            value={method}
            onChange={(e) => selectMethod(e.target.value)}
          >
            <option value="">Choose completed check</option>
            <option value="phone">Phone call</option>
            <option value="video">Video verification</option>
          </select>
          <Textarea
            placeholder="Remarks (required for rejection)"
            maxLength={1000}
            value={remarks}
            onChange={(e) => write(e.target.value)}
          />
          <div className="flex gap-3">
            <Button disabled={!method || saving} onClick={() => ask("Approve")}>
              Approve
            </Button>
            <Button
              variant="outline"
              disabled={!method || !remarks.trim() || saving}
              onClick={() => ask("Reject")}
            >
              Reject
            </Button>
          </div>
        </section>
      )}
      {message && (
        <p role="status" className="rounded-lg bg-muted p-3">
          {message}
        </p>
      )}
      <section className={panel}>
        <h2 className="font-semibold">Service access</h2>
        <p>
          Safar Suraksha ·{" "}
          {!p.active
            ? "Account unavailable"
            : safar
              ? "Active cover"
              : "No active cover"}
        </p>
        <p>
          Review & Rating ·{" "}
          {!p.reviewEligible
            ? "Requires active, approved profile"
            : subscribed
              ? "Active subscription"
              : p.remaining > 0
                ? "Trial available"
                : "No active plan or trial"}
        </p>
        <p className="text-xs">Unused trial rides · {p.remaining}</p>
      </section>
      <section className={panel}>
        <h2 className="font-semibold">Verification history</h2>
        {!p.history.length && <p>No decisions yet.</p>}
        {p.history.map((h, i) => (
          <div key={i} className="break-words">
            <b className="capitalize">{h.decision}</b> · {h.method} ·{" "}
            {h.reviewer} · {stamp(h.at)}
            <p>{h.remarks}</p>
          </div>
        ))}
      </section>
      <section className={panel}>
        <h2 className="font-semibold">Safar Suraksha purchases</h2>
        {!p.purchases.length && <p>No purchases.</p>}
        {p.purchases.map((o) => (
          <div key={o.number} className="break-words">
            <b>{o.plan}</b> · ₹{o.amount.toLocaleString("en-IN")} · {o.status}
            <p>
              {o.number} · {stamp(o.createdAt)}
            </p>
            {o.expiresAt && <p>Expires {stamp(o.expiresAt)}</p>}
          </div>
        ))}
      </section>
      <section className={panel}>
        <h2 className="font-semibold">Review subscriptions</h2>
        {!p.subscriptions.length && <p>No subscriptions.</p>}
        {p.subscriptions.map((s, i) => (
          <p key={i}>
            {s.plan} · {s.status} · {stamp(s.startsAt)} – {stamp(s.endsAt)}
          </p>
        ))}
      </section>
      {action && (
        <ConfirmAction
          title={action + " " + p.name + "?"}
          description={
            changeStatus
              ? "This changes account access. Purchases and verification history are retained."
              : action === "Reject"
                ? "The driver will see your remarks and can resubmit."
                : "This records your manual check. Subscription and trial limits still apply."
          }
          action={action}
          close={() => ask("")}
          confirm={() => void save()}
        />
      )}
    </div>
  );
}

function BadgeControl({
  p,
  path,
  refresh,
}: {
  p: Detail;
  path: string;
  refresh: () => Promise<void>;
}) {
  const verified = p.badge === "verified";
  const [checked, check] = useState(verified);
  const [busy, setBusy] = useState(false);
  const [error, show] = useState("");
  async function save(state: string) {
    setBusy(true);
    try {
      await apiRequest(path + "/badge", {
        method: "PATCH",
        body: { state, revision: p.badgeRevision },
      });
    } catch (e) {
      show(e instanceof Error ? e.message : "Unable to save badge.");
    } finally {
      await refresh();
      setBusy(false);
    }
  }
  return (
    <section className={panel}>
      <h2 className="font-semibold">Verified Driver badge</h2>
      <p className="text-xs text-muted-foreground">
        This badge is shown to passengers. It does not change document approval,
        payments or ride access.
      </p>
      {p.badge === "pending" && (
        <p className="text-info-700">
          Request pending · {p.badgeHistory[0]?.service}
        </p>
      )}
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={checked}
          disabled={busy}
          onChange={(e) => check(e.target.checked)}
        />
        Mark as Verified Driver
      </label>
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={busy || checked === verified}
          onClick={() => void save(checked ? "verified" : "removed")}
        >
          {verified ? "Remove badge" : "Save badge"}
        </Button>
        {p.badge === "pending" && (
          <Button
            variant="outline"
            disabled={busy || checked}
            onClick={() => void save("rejected")}
          >
            Reject request
          </Button>
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {p.badgeHistory.length > 0 && (
        <details>
          <summary className="cursor-pointer">
            Badge history ({p.badgeHistory.length})
          </summary>
          {p.badgeHistory.map((h, i) => (
            <p key={i} className="mt-2 text-xs break-words">
              {stamp(h.at)} · {h.state} ·{" "}
              {h.by === p.id ? "Driver" : "Admin " + h.by} {h.service}
            </p>
          ))}
        </details>
      )}
    </section>
  );
}
