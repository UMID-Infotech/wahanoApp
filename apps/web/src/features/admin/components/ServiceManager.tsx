import { useScope } from "@/features/admin/scope";
import { serviceIdentifiers } from "../serviceIdentifiers";
import { ReviewPrices } from "./ReviewPrices";
import { Plus, Pencil, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogCancel,
  AlertDialogFooter,
} from "@/shared/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableHead,
  TableRow,
  TableHeader,
  TableCell,
} from "@/shared/components/ui/table";
import { useState, useEffect } from "react";
import {
  deleteService,
  getServices,
  saveService,
  type Service,
} from "@/shared/api/serviceMaster";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
const blank: Service = {
  _id: "",
  name: "",
  slug: "",
  code: "",
  description: "",
  icon: "",
  image: "",
  displayOrder: 0,
  isActive: false,
  webVisible: true,
  mobileVisible: true,
  purchaseEnabled: false,
  comingSoon: false,
};
export function ServiceManager() {
  const scope = useScope();
  const [prices, showPrices] = useState(false);
  const [services, update] = useState<Service[]>([]);
  const [editing, edit] = useState<Service | null>(null);
  const [target, confirm] = useState<Service | null>(null);
  const [busy, lock] = useState(false);
  const [loading, load] = useState(true);
  const [error, fail] = useState("");
  const [message, notice] = useState("");
  useEffect(() => {
    if (!loading) return;
    let active = true;
    getServices(true)
      .then((data) => {
        if (active) update(data);
      })
      .catch((err) => {
        if (active) fail(err.message);
      })
      .finally(() => {
        if (active) load(false);
      });
    return () => {
      active = false;
    };
  }, [loading]);
  function clear() {
    fail("");
    notice("");
  }
  if (prices) return <ReviewPrices back={() => showPrices(false)} />;
  async function remove() {
    if (!target) return;
    lock(true);
    clear();
    try {
      await deleteService(target._id);
      scope.refresh();
      update((old) => old.filter((s) => s._id !== target._id));
      notice(target.name + " deleted.");
    } catch (err) {
      fail(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      lock(false);
      confirm(null);
    }
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Manage Services
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Control availability, visibility and new purchases.
          </p>
        </div>
        {!editing && (
          <Button
            disabled={loading}
            onClick={() => {
              clear();
              edit(blank);
            }}
          >
            <Plus />
            Add Service
          </Button>
        )}
      </div>
      {message && (
        <p role="status" className="text-sm text-success-700">
          {message}
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 text-sm text-danger"
        >
          {error}
          {!editing && (
            <Button
              variant="outline"
              onClick={() => {
                clear();
                load(true);
                scope.refresh();
              }}
            >
              Refresh list
            </Button>
          )}
        </div>
      )}
      {editing ? (
        <ServiceEditor
          key={editing._id}
          initial={editing}
          cancel={() => {
            clear();
            edit(null);
          }}
          saved={(service) => {
            scope.refresh();
            update((old) =>
              [...old.filter((s) => s._id !== service._id), service].sort(
                (a, b) =>
                  a.displayOrder - b.displayOrder ||
                  a.name.localeCompare(b.name),
              ),
            );
            edit(null);
            notice(service.name + " saved.");
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
          {loading ? (
            <p className="p-6" role="status">
              Loading services…
            </p>
          ) : !services.length ? (
            <p className="p-6">
              {error ? "Unable to display services." : "No services yet."}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  {["Service", "Code", "Status", "Order", "Actions"].map(
                    (h) => (
                      <TableHead
                        key={h}
                        className={h === "Actions" ? "text-right" : ""}
                      >
                        {h}
                      </TableHead>
                    ),
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {services.map((s) => (
                  <TableRow key={s._id}>
                    <TableCell>
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.slug}</p>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {s.code}
                    </TableCell>
                    <TableCell>
                      <span
                        className={
                          "rounded-full px-2 py-1 text-xs font-semibold " +
                          (s.isActive
                            ? "bg-success-50 text-success-800"
                            : "bg-muted text-muted-foreground")
                        }
                      >
                        {!s.isActive
                          ? "Inactive"
                          : s.comingSoon
                            ? "Coming soon"
                            : !s.purchaseEnabled
                              ? "Sales paused"
                              : "Active"}
                      </span>
                    </TableCell>
                    <TableCell>{s.displayOrder}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            clear();
                            edit(s);
                          }}
                        >
                          <Pencil />
                          Edit
                        </Button>
                        {s.code === "REVIEW_RATING" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => showPrices(true)}
                          >
                            Pricing
                          </Button>
                        )}
                        {s.builtIn ? (
                          <span className="inline-flex min-w-20 items-center justify-center whitespace-nowrap text-xs text-muted-foreground">
                            Built-in
                          </span>
                        ) : (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => confirm(s)}
                          >
                            <Trash2 />
                            Delete
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <p className="border-t p-4 text-xs text-muted-foreground">
            Built-in services can be deactivated. Reassign linked FAQs before
            deleting a custom service.
          </p>
        </div>
      )}
      <AlertDialog
        open={!!target}
        onOpenChange={(open) => {
          if (!open && !busy) confirm(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogTitle>Delete {target?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently removes the service from the catalogue. This action
            cannot be undone.
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <Button variant="destructive" disabled={busy} onClick={remove}>
              {busy ? "Deleting…" : "Delete service"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ServiceEditor({
  initial,
  cancel,
  saved,
}: {
  initial: Service;
  cancel: () => void;
  saved: (item: Service) => void;
}) {
  const [item, set] = useState(initial);
  const [manual, mark] = useState({
    code: !!initial._id,
    slug: !!initial._id,
    badgeRequests: !!initial._id,
  });
  function editField(
    k: "code" | "slug" | "name" | "description" | "image" | "icon",
    value: string,
  ) {
    if (k === "name") {
      const generated = serviceIdentifiers(value);
      set({
        ...item,
        name: value,
        code: manual.code ? item.code : generated.code,
        slug: manual.slug ? item.slug : generated.slug,
        badgeRequests: manual.badgeRequests
          ? !!item.badgeRequests
          : generated.code === "DRIVER_VERIFICATION",
      });
      return;
    }
    if (k === "code" || k === "slug") mark({ ...manual, [k]: true });
    set({ ...item, [k]: k === "code" ? value.toUpperCase() : value });
  }
  const [busy, lock] = useState(false);
  const [error, fail] = useState("");
  return (
    <form
      className="space-y-5 rounded-xl border bg-card p-5 shadow-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        lock(true);
        fail("");
        try {
          saved(await saveService(item));
        } catch (err) {
          fail(err instanceof Error ? err.message : "Unable to save service.");
          lock(false);
        }
      }}
    >
      <div>
        <h2 className="text-lg font-bold">
          {item._id ? "Edit Service" : "Add Service"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {item.builtIn
            ? "Built-in service codes and URLs are protected."
            : item._id
              ? "Changing the slug changes the public URL."
              : "Enter a name to suggest a code and slug. You can edit either field."}
        </p>
      </div>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        {(
          ["name", "code", "slug", "description", "icon", "image"] as const
        ).map((k) => (
          <label className="grid gap-1 text-sm capitalize" key={k}>
            {k}
            <Input
              required={["name", "code", "slug"].includes(k)}
              disabled={(k === "code" || k === "slug") && !!item.builtIn}
              value={item[k]}
              pattern={
                k === "code"
                  ? "[A-Z][A-Z0-9_]{1,59}"
                  : k === "slug"
                    ? "[a-z0-9]+(-[a-z0-9]+)*"
                    : undefined
              }
              title={
                k === "code"
                  ? "Start with a letter. Use 2–60 uppercase letters, digits or underscores."
                  : k === "slug"
                    ? "Use lowercase letters, digits and single hyphens."
                    : undefined
              }
              placeholder={
                k === "code"
                  ? "SERVICE_CODE"
                  : k === "slug"
                    ? "service-slug"
                    : ""
              }
              onChange={(e) => editField(k, e.target.value)}
            />
          </label>
        ))}
        {!item.builtIn && (
          <>
            {(
              [
                ["pricePaise", "Selling price (₹)", 100],
                ["costPaise", "Service purchase cost (₹)", 100],
                ["gstPercent", "GST (%)", 1],
                ["validityDays", "Validity (days)", 1],
              ] as const
            ).map(([key, title, factor]) => (
              <label className="grid gap-1 text-sm" key={key}>
                {title}
                <Input
                  type="number"
                  step={key === "validityDays" ? 1 : 0.01}
                  min={key === "validityDays" ? 1 : 0}
                  max={
                    key === "gstPercent"
                      ? 100
                      : key === "validityDays"
                        ? 36500
                        : 10000000
                  }
                  required={
                    item.pricePaise !== undefined ||
                    item.costPaise !== undefined
                  }
                  defaultValue={
                    item[key] === undefined ? "" : item[key] / factor
                  }
                  onChange={(e) =>
                    set({
                      ...item,
                      [key]:
                        e.target.value === ""
                          ? undefined
                          : factor === 100
                            ? Math.round(Number(e.target.value) * 100)
                            : Number(e.target.value),
                    })
                  }
                />
              </label>
            ))}
            {item.pricePaise !== undefined && (
              <p className="rounded-lg bg-muted p-3 text-sm sm:col-span-2">
                Payable ₹
                {(
                  (item.pricePaise +
                    Math.round(
                      (item.pricePaise * (item.gstPercent ?? 0)) / 100,
                    )) /
                  100
                ).toFixed(2)}{" "}
                {item.costPaise !== undefined &&
                  " · Margin before commission ₹" +
                    ((item.pricePaise - item.costPaise) / 100).toFixed(2)}
              </p>
            )}
          </>
        )}
        <label className="grid gap-1 text-sm">
          Display order
          <Input
            required
            type="number"
            min="0"
            value={item.displayOrder}
            onChange={(e) =>
              set({ ...item, displayOrder: Number(e.target.value) })
            }
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={item.isActive}
            onChange={(e) => set({ ...item, isActive: e.target.checked })}
          />
          Active service
        </label>
        {!item.builtIn && (
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={!!item.badgeRequests}
              onChange={(e) => {
                mark({ ...manual, badgeRequests: true });
                set({ ...item, badgeRequests: e.target.checked });
              }}
            />
            Accept Verified Driver badge requests through this service
          </label>
        )}
        {(
          [
            ["webVisible", "Show on website"],
            ["mobileVisible", "Show on mobile app"],
            ["purchaseEnabled", "Allow new purchases"],
            ["comingSoon", "Coming soon"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={item[key]}
              onChange={(e) => set({ ...item, [key]: e.target.checked })}
            />
            {label}
          </label>
        ))}
        <p className="text-sm text-muted-foreground sm:col-span-2">
          Coming soon pauses purchases. Existing customers keep their access.
        </p>
      </fieldset>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          onClick={cancel}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : item._id ? "Save changes" : "Create service"}
        </Button>
      </div>
    </form>
  );
}
