import { UserForm } from "@/features/admin/components/UserForm";
import { ROLE_LABELS } from "@/shared/types/auth";
import { stamp, select } from "@/features/admin/accessFormat";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Pencil,
  Trash2,
  ShieldCheck,
  History as Clock,
  Users,
  ClipboardList,
} from "lucide-react";
import { useAuth } from "@/shared/context/AuthContext";
import { getUsers, deleteUser, type AdminUser } from "@/shared/api/userService";
import { apiRequest } from "@/shared/api/api";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import {
  Sheet,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetContent,
} from "@/shared/components/ui/sheet";
import {
  AdminSearch,
  ConfirmAction,
  PagedList,
} from "@/features/admin/components/AdminControls";
import {
  Numbers,
  History,
  Dates,
} from "@/features/admin/components/AccessHistory";
import { dayIST } from "@/features/admin/period";
export const Route = createFileRoute("/admin/users/")({ component: UsersPage });
const tabs = [
  ["Accounts", Users],
  ["Mobile access", ShieldCheck],
  ["Login history", Clock],
  ["Admin activity", ClipboardList],
] as const;
const roles = {
  admin: "Admin",
  sub_admin: "Sub-Admin",
  on_role_agent: "Agent",
  off_role_agent: ROLE_LABELS.off_role_agent,
  driver: "Driver",
};
function UsersPage() {
  const [tab, setTab] = useState(0);
  return (
    <div className="min-w-0 space-y-5">
      <h1 className="text-3xl font-bold tracking-tight">Users & access</h1>
      <div className="flex flex-wrap gap-2">
        {tabs.map(([name, Icon], i) => (
          <Button
            key={name}
            aria-pressed={tab === i}
            variant={tab === i ? "default" : "outline"}
            onClick={() => setTab(i)}
          >
            <Icon />
            {name}
          </Button>
        ))}
      </div>
      <section className="rounded-2xl border bg-surface p-4 shadow-sm sm:p-6">
        {tab === 0 ? (
          <Accounts />
        ) : tab === 1 ? (
          <Numbers />
        ) : (
          <History key={tab} login={tab === 2} />
        )}
      </section>
    </div>
  );
}
function Accounts() {
  const { user } = useAuth();
  const [rows, setRows] = useState<AdminUser[]>(),
    [q, setQ] = useState(""),
    [role, setRole] = useState(""),
    [status, setStatus] = useState(""),
    [from, setFrom] = useState(""),
    [to, setTo] = useState(""),
    [error, setError] = useState(""),
    [detail, setDetail] = useState<AdminUser>(),
    [remove, setRemove] = useState<AdminUser>(),
    [reason, setReason] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    void getUsers()
      .then(setRows)
      .catch((e) => setError(e.message));
  }, []);
  const [creating, create] = useState(false);
  if (creating)
    return (
      <div className="space-y-5">
        <h2 className="font-bold">Create sub-admin</h2>
        <UserForm
          creating
          onCancel={() => create(false)}
          initialUser={{
            _id: "",
            name: "",
            email: "",
            phone: "",
            status: "active",
            role: "sub_admin",
            createdAt: "",
            updatedAt: "",
            lastLogin: null,
          }}
          onSubmit={async (body) => {
            const { user } = await apiRequest<{ user: AdminUser }>(
              "/api/admin/sub-admins",
              { method: "POST", body },
            );
            setRows((old) => [user, ...(old ?? [])]);
            setQ("");
            setRole("sub_admin");
            setStatus("");
            setFrom("");
            setTo("");
            create(false);
          }}
        />
      </div>
    );
  const match = q.trim().toLowerCase();
  const filtered = (rows ?? []).filter(
    (r) =>
      (!role || r.role === role) &&
      (!status || (r.blockedAt ? "blocked" : r.status) === status) &&
      (!from || dayIST(r.createdAt) >= from) &&
      (!to || dayIST(r.createdAt) <= to) &&
      (!match ||
        [r.name, r.email, r.phone].some((v) =>
          v.toLowerCase().includes(match),
        ) ||
        (/^[+\d ()-]+$/.test(match) &&
          !!match.match(/\d/) &&
          ("91" + r.phone).includes(match.replace(/\D/g, "")))),
  );
  async function change(r: AdminUser, deleting = false) {
    setBusy(true);
    setError("");
    try {
      if (deleting) await deleteUser(r._id);
      else
        await apiRequest("/api/admin/access/users/" + r._id, {
          method: "PATCH",
          body: { blocked: !r.blockedAt, reason },
        });
      setDetail(undefined);
      setRows(await getUsers());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function open(r: AdminUser) {
    setDetail(r);
    setReason("");
    setError("");
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">
          Accounts {rows && "(" + filtered.length + " of " + rows.length + ")"}
        </h2>
        <Button onClick={() => create(true)} disabled={!rows}>
          Create sub-admin
        </Button>
        <AdminSearch
          value={q}
          onChange={setQ}
          placeholder="Search name, email or mobile"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select
          className={select}
          aria-label="Role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="">All roles</option>
          {Object.entries(roles).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <select
          className={select}
          aria-label="Account status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {["active", "blocked", "inactive", "pending", "suspended"].map(
            (s) => (
              <option value={s} key={s}>
                {s[0]?.toUpperCase() + s.slice(1)}
              </option>
            ),
          )}
        </select>
        <Dates from={from} to={to} setFrom={setFrom} setTo={setTo} />
        <Button
          variant="ghost"
          onClick={() => {
            setQ("");
            setRole("");
            setStatus("");
            setFrom("");
            setTo("");
          }}
        >
          Reset
        </Button>
      </div>
      <p className="text-xs text-copy-500">
        Dates filter registrations in IST. Select a name to view the profile.
      </p>
      {error && (
        <p role="alert" className="text-danger-700">
          {error}
        </p>
      )}
      {!rows ? (
        !error && <p>Loading accounts…</p>
      ) : (
        <PagedList
          key={JSON.stringify([q, status, role, from, to])}
          rows={filtered}
          empty="No matching accounts."
        >
          {(items) => (
            <div className="divide-y border-t">
              {items.map((r) => (
                <div
                  key={r._id}
                  className="grid items-center gap-3 py-4 text-sm md:grid-cols-[minmax(0,1.4fr)_1fr_auto]"
                >
                  <div className="min-w-0">
                    <button
                      className="text-left font-semibold break-all text-primary hover:underline"
                      onClick={() => open(r)}
                    >
                      {r.name}
                      {user?.id === r._id ? " (you)" : ""}
                    </button>
                    <p className="break-all text-xs text-copy-600">{r.email}</p>
                    <p className="text-xs text-copy-600">{r.phone}</p>
                  </div>
                  <div>
                    <b>{roles[r.role]}</b>{" "}
                    <span
                      className={
                        r.blockedAt ? "text-danger-700" : "text-copy-600"
                      }
                    >
                      · {r.blockedAt ? "Blocked" : r.status}
                    </span>
                    <p className="mt-1 text-xs text-copy-500">
                      Joined {stamp(r.createdAt)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => open(r)}>
                      {user?.id === r._id
                        ? "Profile"
                        : r.blockedAt
                          ? "Unblock"
                          : "Block"}
                    </Button>
                    {!r.blockedAt && (
                      <Button asChild variant="outline" size="sm">
                        <Link
                          aria-label={"Edit " + r.name}
                          to="/admin/users/$id/edit"
                          params={{ id: r._id }}
                        >
                          <Pencil />
                          Edit
                        </Link>
                      </Button>
                    )}
                    {r.role !== "on_role_agent" &&
                      r.role !== "off_role_agent" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-danger-700"
                          disabled={busy || user?.id === r._id}
                          aria-label={"Delete " + r.name}
                          onClick={() => setRemove(r)}
                        >
                          <Trash2 />
                        </Button>
                      )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </PagedList>
      )}
      {remove && (
        <ConfirmAction
          title={"Delete " + remove.name + "?"}
          description="This permanently removes the account. This action cannot be undone."
          action="Delete"
          close={() => setRemove(undefined)}
          confirm={() => {
            void change(remove, true);
            setRemove(undefined);
          }}
        />
      )}
      {detail && (
        <Sheet
          open
          onOpenChange={(v) => {
            if (!v) setDetail(undefined);
          }}
        >
          <SheetContent className="overflow-y-auto p-6">
            <SheetHeader className="px-0">
              <SheetTitle>{detail.name}</SheetTitle>
              <SheetDescription>
                {roles[detail.role]} ·{" "}
                {detail.blockedAt ? "Blocked" : detail.status}
              </SheetDescription>
            </SheetHeader>
            <dl className="space-y-3 text-sm">
              {Object.entries({
                Email: detail.email,
                Mobile: detail.phone || "—",
                Registered: stamp(detail.createdAt),
                "Last login": stamp(detail.lastLogin),
                Updated: stamp(detail.updatedAt),
                ...(detail.blockedAt
                  ? {
                      "Blocked on": stamp(detail.blockedAt),
                      Reason: detail.blockReason,
                    }
                  : {}),
              }).map(([key, val]) => (
                <div key={key}>
                  <dt className="text-xs text-copy-500">{key}</dt>
                  <dd className="break-all">{val}</dd>
                </div>
              ))}
            </dl>
            {user?.id !== detail._id && (
              <div className="mt-6 space-y-3 border-t pt-5">
                <p className="text-sm">
                  {detail.blockedAt
                    ? "Restore the previous account status. Mobile restrictions still apply."
                    : "Blocking signs this user out of all sessions."}
                </p>
                {!detail.blockedAt && (
                  <Input
                    placeholder="Reason for blocking"
                    maxLength={200}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                )}
                <Button
                  variant={detail.blockedAt ? "default" : "destructive"}
                  disabled={busy || (!detail.blockedAt && !reason.trim())}
                  onClick={() => void change(detail)}
                >
                  {detail.blockedAt ? "Unblock account" : "Block account"}
                </Button>
              </div>
            )}
            {error && <p className="text-danger-700">{error}</p>}
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
