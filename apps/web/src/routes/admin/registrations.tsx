import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { PagedList } from "@/features/admin/components/AdminControls";
import { stamp, select } from "@/features/admin/accessFormat";
export const Route = createFileRoute("/admin/registrations")({
  component: Requests,
});
interface Applicant {
  _id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  city: string;
  state: string;
  registration: string;
  createdAt: string;
  reviewedAt?: string;
  reason?: string;
}
const path = "/api/admin/registrations";
function Requests() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["registrations"],
    queryFn: () => apiRequest<{ rows: Applicant[] }>(path),
  });
  const [filter, set] = useState("pending"),
    [q, search] = useState(""),
    [busy, lock] = useState(false),
    [msg, show] = useState(""),
    [failure, fail] = useState("");
  const [choice, choose] = useState<{
    user: Applicant;
    approve: boolean;
  } | null>(null);
  const rows = (data?.rows ?? []).filter(
    (u) =>
      (filter === "all" || u.registration === filter) &&
      [u.name, u.email, u.phone]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">Registration requests</h1>
      <p className="text-sm text-muted-foreground">
        Website applications are for franchises. Add internal agents from
        Agents.
      </p>
      {msg && (
        <p role="status" className="text-success-700">
          {msg}
        </p>
      )}
      {choice ? (
        <form
          className="max-w-xl space-y-4 rounded-2xl border bg-card p-6 shadow-sm"
          onSubmit={async (e) => {
            e.preventDefault();
            const fields = Object.fromEntries(new FormData(e.currentTarget));
            lock(true);
            fail("");
            try {
              await apiRequest(path + "/" + choice.user._id, {
                method: "PATCH",
                body: {
                  ...fields,
                  decision: choice.approve ? "approved" : "rejected",
                },
              });
              show(
                choice.user.name +
                  (choice.approve
                    ? " approved. Franchise account activated."
                    : " rejected."),
              );
              choose(null);
              await refetch();
            } catch (e) {
              fail(e instanceof Error ? e.message : "Could not save.");
            } finally {
              lock(false);
            }
          }}
        >
          <h2 className="text-lg font-bold">
            {choice.approve ? "Approve" : "Reject"} {choice.user.name}?
          </h2>
          <p>
            {choice.user.email} · {choice.user.phone}
          </p>
          {choice.approve ? (
            <>
              <label className="grid gap-2 text-sm">
                Referral code
                <Input required name="couponCode" className="uppercase" />
              </label>
              <label className="grid gap-2 text-sm">
                Customer discount (₹)
                <Input
                  type="number"
                  required
                  min={1}
                  step=".01"
                  name="discountAmount"
                />
              </label>
              <p className="text-sm text-muted-foreground">
                Approval activates both the account and referral code.
              </p>
            </>
          ) : (
            <label className="grid gap-2 text-sm">
              Rejection reason
              <Input name="reason" required maxLength={500} />
            </label>
          )}
          {failure && (
            <p role="alert" className="text-danger">
              {failure}
            </p>
          )}
          <div className="flex gap-2">
            <Button disabled={busy}>
              Confirm {choice.approve ? "approval" : "rejection"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => choose(null)}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder="Search name, email or phone"
              className="max-w-sm"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Registration status"
              className={select}
              value={filter}
              onChange={(e) => set(e.target.value)}
            >
              {["pending", "approved", "rejected", "all"].map((k) => (
                <option key={k} value={k}>
                  {k.charAt(0).toUpperCase() + k.slice(1)}
                </option>
              ))}
            </select>
          </div>
          {isPending ? (
            "Loading…"
          ) : error ? (
            <p role="alert">{error.message}</p>
          ) : (
            <PagedList
              rows={rows}
              key={q + filter}
              empty="No matching registrations."
            >
              {(items) => (
                <div className="divide-y rounded-2xl border bg-card px-5">
                  {items.map((u) => (
                    <article
                      key={u._id}
                      className="flex flex-wrap items-center justify-between gap-4 py-5 text-sm"
                    >
                      <div className="min-w-0 space-y-1 break-words">
                        <h2 className="font-semibold">
                          {u.name} ·{" "}
                          <span className="capitalize text-primary">
                            {u.registration}
                          </span>
                        </h2>
                        <p>
                          {u.phone} · {u.email}
                        </p>
                        <p>{[u.city, u.state].filter(Boolean).join(", ")}</p>
                        <p>{u.message}</p>
                        <p className="text-xs text-muted-foreground">
                          Received {stamp(u.createdAt)}{" "}
                          {u.reviewedAt && " · Reviewed " + stamp(u.reviewedAt)}
                        </p>
                        {u.reason && <p>Reason · {u.reason}</p>}
                      </div>
                      {u.registration === "pending" && (
                        <div className="flex gap-2">
                          {[true, false].map((approve) => (
                            <Button
                              key={String(approve)}
                              variant={approve ? "default" : "outline"}
                              onClick={() => {
                                choose({ user: u, approve });
                                fail("");
                                show("");
                              }}
                            >
                              {approve ? "Approve" : "Reject"}
                            </Button>
                          ))}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </PagedList>
          )}
        </>
      )}
    </div>
  );
}
