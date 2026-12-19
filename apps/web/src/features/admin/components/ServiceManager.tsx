import { useScope } from "@/features/admin/scope";
import { serviceIdentifiers } from "../serviceIdentifiers";
import { Plus, Pencil } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import { describe, type Terms, useServiceTerms } from "./ServiceTerms";
import { money, date } from "../purchases";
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
  getServiceSettings,
  type Integration,
  type ServiceType,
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
export function ServiceManager({
  create = true,
  modify = true,
}: { create?: boolean; modify?: boolean } = {}) {
  const scope = useScope();

  const [options, optionsFor] = useState<Integration[]>([]);
  const [services, update] = useState<Service[]>([]);
  const [editing, edit] = useState<Service | null>(null);
  const [loading, load] = useState(true);
  const [error, fail] = useState("");
  const [message, notice] = useState("");
  useEffect(() => {
    if (!loading) return;
    let active = true;
    getServiceSettings()
      .then((data) => {
        if (active) {
          update(data.services);
          optionsFor(data.integrations ?? []);
        }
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
        {create && !editing && (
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
          options={options}
          initial={editing}
          cancel={() => {
            clear();
            edit(null);
            load(true);
            scope.refresh();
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
                  {[
                    "Service",
                    "Code",
                    "Selling price",
                    "Purchase cost",
                    "GST",
                    "Status",
                    "Order",
                    "Actions",
                  ].map((h) => (
                    <TableHead
                      key={h}
                      className={h === "Actions" ? "text-right" : ""}
                    >
                      {h}
                    </TableHead>
                  ))}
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
                      {s.builtIn
                        ? "Plan-wise"
                        : money(
                            s.pricePaise == null
                              ? undefined
                              : s.pricePaise / 100,
                          )}
                    </TableCell>
                    <TableCell>
                      {s.builtIn
                        ? "Plan-wise"
                        : money(
                            s.costPaise == null ? undefined : s.costPaise / 100,
                          )}
                    </TableCell>
                    <TableCell>
                      {s.builtIn
                        ? "Plan-wise"
                        : s.gstPercent == null
                          ? "—"
                          : s.gstPercent + "%"}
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
                        {modify && (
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
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      )}
    </div>
  );
}

function ServiceEditor({
  options,
  initial,
  cancel,
  saved,
}: {
  options: Integration[];
  initial: Service;
  cancel: () => void;
  saved: (item: Service) => void;
}) {
  const [item, set] = useState(initial);
  const fixed = options.find((o) => o.code === item.code && item.builtIn);
  const kind = item.serviceType ?? fixed?.kind ?? "wahano";
  const integration =
    item.integration ??
    fixed?.key ??
    (item.badgeRequests ? "verification" : "none");
  const available = options.filter(
    (o) => o.kind === kind && (fixed ? o.key === fixed.key : !o.code),
  );
  const pricing = useServiceTerms(initial);
  const [persisted, remember] = useState(initial);
  const [manual, mark] = useState({
    code: !!initial._id,
    slug: !!initial._id,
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
        badgeRequests: !!item.badgeRequests,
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
        if (!pricing.confirmPrice()) return;
        let metadataSaved = false;
        lock(true);
        fail("");
        try {
          let result = persisted;
          if (
            !item.builtIn ||
            JSON.stringify(item) !== JSON.stringify(persisted)
          ) {
            result = await saveService(
              item.builtIn ? item : { ...item, ...pricing.values },
            );
            metadataSaved = true;
            remember(result);
            set(result);
          }
          await pricing.savePlan();
          saved(result);
        } catch (err) {
          fail(
            (metadataSaved
              ? "Service details saved. Plan pricing could not be saved. "
              : "") +
              (err instanceof Error ? err.message : "Unable to save service."),
          );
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
            ? "Select a plan to manage its price and validity."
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
        <label className="grid gap-1 text-sm">
          Service type
          <select
            className="h-10 rounded-md border bg-background px-3"
            value={kind}
            disabled={!!item.builtIn}
            onChange={(e) => {
              set({
                ...item,
                serviceType: e.target.value as ServiceType,
                integration: "none",
                badgeRequests: false,
                purchaseEnabled: false,
              });
            }}
          >
            <option value="wahano">WAHANO</option>
            <option value="third_party">Third party</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Service integration
          <select
            className="h-10 rounded-md border bg-background px-3"
            value={integration}
            disabled={!!item.builtIn}
            onChange={(e) => {
              set({
                ...item,
                serviceType: kind,
                integration: e.target.value,
                badgeRequests: e.target.value === "verification",
              });
            }}
          >
            {!fixed && <option value="none">Information only</option>}
            {available.map((o) => (
              <option key={o.key} value={o.key}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm text-muted-foreground sm:col-span-2">
          {fixed
            ? "This service has a protected workflow. Manage its products in Plans & services."
            : kind === "third_party" && !available.length
              ? "No additional provider is enabled. Save as a draft until the integration is available."
              : "Verified Driver accepts requests for manual review. Payments never grant a badge."}
        </p>
        {pricing.editor}
        {pricing.historyPath && (
          <History key={pricing.historyPath} path={pricing.historyPath} />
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

        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            disabled={
              item.builtIn ? !initial.badgeRequests : kind === "third_party"
            }
            checked={!!item.badgeRequests}
            onChange={(e) => {
              set({
                ...item,
                badgeRequests: e.target.checked,
                ...(!item.builtIn
                  ? { integration: e.target.checked ? "verification" : "none" }
                  : {}),
              });
            }}
          />
          Accept Verified Driver badge requests through this service
        </label>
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

function History({ path }: { path: string }) {
  const [open, show] = useState(false);
  const q = useQuery({
    queryKey: ["price-history", path],
    enabled: open,
    gcTime: 0,
    queryFn: () =>
      apiRequest<{
        history: {
          identity: string;
          at: string;
          before: Terms;
          after: Terms;
        }[];
      }>("/api/admin/price-history/" + path),
  });
  return (
    <details
      className="text-sm sm:col-span-2"
      onToggle={(e) => show(e.currentTarget.open)}
    >
      <summary className="cursor-pointer font-medium text-primary">
        Price change history
      </summary>
      {q.error ? (
        <p>History unavailable.</p>
      ) : q.data ? (
        q.data.history.length ? (
          q.data.history.map((h, i) => (
            <div key={i} className="mt-2 rounded-lg border p-3">
              <strong>
                {date(h.at)} · {h.identity}
              </strong>
              <p>Before · {describe(h.before)}</p>
              <p>After · {describe(h.after)}</p>
            </div>
          ))
        ) : (
          <p>No recorded price changes.</p>
        )
      ) : (
        <p>Loading…</p>
      )}
    </details>
  );
}
