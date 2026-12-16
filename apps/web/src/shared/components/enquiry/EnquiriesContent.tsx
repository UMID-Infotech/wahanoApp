import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Phone, MessageCircle } from "lucide-react";
import { useAuth } from "@/shared/context/AuthContext";
import {
  AdminSearch,
  PagedList,
} from "@/features/admin/components/AdminControls";
import { select, stamp } from "@/features/admin/accessFormat";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Textarea } from "@/shared/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/shared/components/ui/sheet";
import {
  ENQUIRY_STATUS_LABELS as labels,
  FOLLOW_UP_STATUS_OPTIONS,
  REMARK_MAX,
  listEnquiries,
  updateEnquiry,
  assignEnquiries,
  type Enquiry,
  type EnquiryStatus,
  type Franchise,
  type FollowUpStatus,
} from "@/shared/api/enquiryService";
const STATUS_BADGE_CLASS: Record<EnquiryStatus, string> = {
  new: "border-info-300 bg-info-50 text-info-800",
  connected: "border-success-300 bg-success-50 text-success-800",
  not_connected: "border-warning-300 bg-warning-50 text-warning-800",
  busy: "border-warning-300 bg-warning-50 text-warning-800",
  switched_off: "border-warning-300 bg-warning-50 text-warning-800",
  call_back_later: "border-review-300 bg-review-50 text-review-800",
  wrong_number: "border-danger-300 bg-danger-50 text-danger-800",
  not_interested: "border-danger-300 bg-danger-50 text-danger-800",
};
const dateIST = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Kolkata" });
const blank = { q: "", status: "", from: "", to: "", owner: "" };
type Task = { kind: "edit"; row: Enquiry } | { kind: "assign"; ids: string[] };
export function EnquiriesContent() {
  const { user } = useAuth();
  const admin = user?.role === "admin",
    franchise = user?.role === "off_role_agent";
  const { data, error, refetch } = useQuery({
    queryKey: ["callback-enquiries", user?.id, user?.role],
    enabled: !!user,
    queryFn: () => listEnquiries(admin),
    refetchInterval: 20000,
    refetchOnWindowFocus: "always",
    gcTime: 0,
    retry: false,
  });
  const [filters, set] = useState(blank),
    [picked, pick] = useState<string[]>([]),
    [task, open] = useState<Task | null>(null),
    [notice, tell] = useState("");
  function filter(delta: Partial<typeof blank>) {
    set({ ...filters, ...delta });
    pick([]);
    tell("");
  }
  if (error)
    return (
      <div role="alert">
        {error.message}{" "}
        <Button variant="outline" onClick={() => void refetch()}>
          Retry
        </Button>
      </div>
    );
  if (!data) return <p role="status">Loading enquiries…</p>;
  const { enquiries, franchises } = data;
  const names = new Map(franchises.map((f) => [f._id, f.name]));
  const { q, status, from, to, owner } = filters;
  const rows = enquiries.filter((e) => {
    const day = dateIST.format(new Date(e.createdAt));
    return (
      (!from || day >= from) &&
      (!to || day <= to) &&
      (!status || status === e.status) &&
      (!owner ||
        (owner === "assigned"
          ? !!e.assignedFranchise
          : owner === "unassigned"
            ? !e.assignedFranchise
            : e.assignedFranchise === owner)) &&
      (e.name + " " + e.phone).toLowerCase().includes(q.trim().toLowerCase())
    );
  });
  const assigned = rows.filter((e) => e.assignedFranchise).length;
  const count = (s: EnquiryStatus) => rows.filter((e) => e.status === s).length;
  const totals = {
    Total: rows.length,
    New: count("new"),
    Assigned: assigned,
    Unassigned: rows.length - assigned,
    Connected: count("connected"),
    "Call back later": count("call_back_later"),
  };
  function toggle(ids: string[], on: boolean) {
    pick(
      on
        ? [...new Set([...picked, ...ids])]
        : picked.filter((id) => !ids.includes(id)),
    );
  }
  return (
    <section className="min-w-0 space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Enquiries</h1>
          <p className="text-sm text-copy-600">
            {franchise
              ? "Callback requests assigned to you"
              : "Safar Suraksha callback requests"}
          </p>
        </div>
        {admin && picked.length > 0 && (
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => pick([])}>
              Clear selection
            </Button>
            <Button onClick={() => open({ kind: "assign", ids: picked })}>
              Assign selected ({picked.length})
            </Button>
          </div>
        )}
      </header>
      {admin && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {Object.entries(totals).map(([label, n]) => (
            <div
              key={label}
              className="rounded-xl border bg-surface p-4 shadow-sm first:bg-primary first:text-primary-foreground"
            >
              <p className="text-sm">{label}</p>
              <strong className="text-2xl">{n}</strong>
            </div>
          ))}
        </div>
      )}
      <div className="space-y-4 rounded-xl border bg-surface p-4 shadow-sm">
        <div className="grid items-end gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <AdminSearch
            placeholder="Name or mobile"
            value={q}
            onChange={(q) => filter({ q })}
          />
          <select
            className={select + " w-full"}
            aria-label="Filter status"
            value={status}
            onChange={(e) => filter({ status: e.target.value })}
          >
            <option value="">All statuses</option>
            {Object.entries(labels).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          {!franchise && (
            <select
              className={select + " w-full"}
              aria-label="Filter assignment"
              value={owner}
              onChange={(e) => filter({ owner: e.target.value })}
            >
              <option value="">All assignments</option>
              <option value="assigned">Assigned</option>
              <option value="unassigned">Unassigned</option>
              {franchises.map((f) => (
                <option value={f._id} key={f._id}>
                  {f.name}
                </option>
              ))}
            </select>
          )}
          <label>
            Received from (IST)
            <Input
              type="date"
              value={from}
              max={to}
              onChange={(e) => filter({ from: e.target.value })}
            />
          </label>
          <label>
            Through (IST)
            <Input
              type="date"
              value={to}
              min={from}
              onChange={(e) => filter({ to: e.target.value })}
            />
          </label>
          <Button variant="outline" onClick={() => filter(blank)}>
            Reset filters
          </Button>
        </div>
        {notice && (
          <p role="status" className="text-sm text-success-800">
            {notice}
          </p>
        )}
        <PagedList
          rows={rows}
          key={JSON.stringify(filters)}
          empty="No matching enquiries."
        >
          {(items) => (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted text-xs text-copy-600">
                  <tr>
                    {admin && (
                      <th className="p-2">
                        <input
                          type="checkbox"
                          aria-label="Select page"
                          checked={items.every((r) => picked.includes(r._id))}
                          onChange={(e) =>
                            toggle(
                              items.map((r) => r._id),
                              e.target.checked,
                            )
                          }
                        />
                      </th>
                    )}
                    {[
                      "Customer",
                      "Assigned to",
                      "Status",
                      "Comment",
                      "Last updated",
                      "Actions",
                    ].map((l) => (
                      <th className="p-3" key={l}>
                        {l}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((r) => (
                    <tr
                      key={r._id}
                      className="border-b last:border-0 hover:bg-muted/40"
                    >
                      {admin && (
                        <td className="p-2">
                          <input
                            aria-label={"Select " + r.name}
                            type="checkbox"
                            checked={picked.includes(r._id)}
                            onChange={(e) => toggle([r._id], e.target.checked)}
                          />
                        </td>
                      )}
                      <td className="min-w-40 max-w-56 break-words p-3">
                        <strong>{r.name}</strong>
                        <div className="mt-1 flex items-center gap-3 text-primary">
                          <a
                            className="flex items-center gap-1"
                            href={"tel:+91" + r.phone}
                          >
                            <Phone size={14} />
                            {r.phone}
                          </a>
                          <a
                            aria-label={"WhatsApp " + r.name}
                            href={"https://wa.me/91" + r.phone}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <MessageCircle size={16} />
                          </a>
                        </div>
                        <small>{stamp(r.createdAt)}</small>
                      </td>
                      <td className="min-w-28 p-3">
                        {r.assignedFranchise
                          ? (names.get(r.assignedFranchise) ?? "Unavailable")
                          : "Unassigned"}
                      </td>
                      <td className="p-3">
                        <span
                          className={
                            "rounded-full border px-2 py-1 text-xs whitespace-nowrap " +
                            STATUS_BADGE_CLASS[r.status]
                          }
                        >
                          {labels[r.status]}
                        </span>
                      </td>
                      <td className="min-w-36 max-w-64 p-3">
                        <div className="line-clamp-3 break-words">
                          {r.comment || "—"}
                        </div>
                      </td>
                      <td className="min-w-32 p-3">
                        {r.lastUpdatedByName || "—"}
                        <small className="block">{stamp(r.updatedAt)}</small>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => open({ kind: "edit", row: r })}
                          >
                            Update
                          </Button>
                          {admin && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                open({ kind: "assign", ids: [r._id] })
                              }
                            >
                              {r.assignedFranchise ? "Reassign" : "Assign"}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </PagedList>
      </div>
      {task &&
        (task.kind === "assign" ||
          enquiries.some((r) => r._id === task.row._id)) && (
          <Editor
            task={task}
            admin={admin}
            franchises={franchises}
            close={() => open(null)}
            refresh={() => void refetch()}
            done={(message) => {
              tell(message);
              pick([]);
              open(null);
              void refetch();
            }}
          />
        )}
    </section>
  );
}
function Editor({
  task,
  admin,
  franchises,
  close,
  done,
  refresh,
}: {
  task: Task;
  admin: boolean;
  franchises: Franchise[];
  close: () => void;
  done: (message: string) => void;
  refresh: () => void;
}) {
  const [search, find] = useState(""),
    [owner, choose] = useState(""),
    [saving, busy] = useState(false),
    [error, warn] = useState("");
  const [status, change] = useState<FollowUpStatus | "">(
    task.kind === "edit" && task.row.status !== "new" ? task.row.status : "",
  );
  const [comment, write] = useState(
    task.kind === "edit" ? task.row.comment : "",
  );
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (saving) return;
    busy(true);
    warn("");
    try {
      if (task.kind === "assign" && owner) {
        const { changed } = await assignEnquiries(
          task.ids,
          owner === "none" ? null : owner,
        );
        done(
          changed ? "Assignments updated: " + changed : "Assignment unchanged.",
        );
      } else if (task.kind === "edit" && status) {
        await updateEnquiry(admin, task.row._id, {
          status,
          remark: comment,
          updatedAt: task.row.updatedAt,
        });
        done("Enquiry updated.");
      }
    } catch (err) {
      warn(err instanceof Error ? err.message : "Unable to save.");
      refresh();
    } finally {
      busy(false);
    }
  }
  return (
    <Sheet
      open
      onOpenChange={(v) => {
        if (!v && !saving) close();
      }}
    >
      <SheetContent className="w-full overflow-auto">
        <SheetHeader>
          <SheetTitle>
            {task.kind === "edit" ? "Update enquiry" : "Assign franchise"}
          </SheetTitle>
          <SheetDescription>
            {task.kind === "edit"
              ? task.row.name + " · " + task.row.phone
              : task.ids.length +
                " selected. Changing the assignment removes the previous franchise’s access."}
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={submit} className="mt-6 space-y-4 text-sm">
          {task.kind === "edit" ? (
            <>
              <label className="block">
                Call status
                <select
                  required
                  className={select + " mt-2 w-full"}
                  value={status}
                  onChange={(e) => change(e.target.value as FollowUpStatus)}
                >
                  <option value="">Choose a status</option>
                  {FOLLOW_UP_STATUS_OPTIONS.map((s) => (
                    <option value={s.value} key={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                Comment{status === "connected" ? " (required)" : ""}
                <Textarea
                  className="mt-2"
                  rows={6}
                  required={status === "connected"}
                  maxLength={REMARK_MAX}
                  value={comment}
                  onChange={(e) => write(e.target.value)}
                />
              </label>
              <p className="text-xs">
                Saving replaces the current comment. {comment.length}/
                {REMARK_MAX}
              </p>
            </>
          ) : (
            <>
              <Input
                placeholder="Search name, city or state"
                aria-label="Search franchises"
                value={search}
                onChange={(e) => {
                  find(e.target.value);
                  choose("");
                }}
              />
              <label className="block">
                Franchise
                <select
                  className={select + " mt-2 w-full"}
                  required
                  value={owner}
                  onChange={(e) => choose(e.target.value)}
                >
                  <option value="">Choose a franchise</option>
                  <option value="none">Remove assignment</option>
                  {franchises
                    .filter(
                      (f) =>
                        f.available &&
                        (f.name + " " + f.location)
                          .toLowerCase()
                          .includes(search.toLowerCase().trim()),
                    )
                    .map((f) => (
                      <option key={f._id} value={f._id}>
                        {[f.name, f.location].filter(Boolean).join(" · ")}
                      </option>
                    ))}
                </select>
              </label>
            </>
          )}
          {error && (
            <p role="alert" className="text-danger-800">
              {error}
            </p>
          )}
          <Button
            disabled={saving || (status === "connected" && !comment.trim())}
            type="submit"
          >
            Save changes
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
