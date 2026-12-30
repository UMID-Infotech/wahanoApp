import { IconPicker } from "./IconPicker";
import { ImageHint } from "@/shared/components/ImageGuidance";
import { useAuth } from "@/shared/context/AuthContext";
import { useScope } from "@/features/admin/scope";
import { serviceIdentifiers } from "../serviceIdentifiers";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/shared/api/api";
import {
  describe,
  type Terms,
  useServiceTerms,
  useServicePlans,
} from "./ServiceTerms";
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
  getAdminCatalog,
  type IntegrationOption,
  type BuiltInServiceTemplate,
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
function PricingCells({ service }: { service: Service }) {
  const query = useServicePlans(service);
  const plans = query.data ?? [];
  if (service.builtIn && !plans.length)
    return (
      <TableCell colSpan={3}>
        {query.isPending
          ? "Loading prices…"
          : query.isError
            ? "Unable to load prices"
            : "No plans configured"}
      </TableCell>
    );
  const rows = service.builtIn ? plans : [service];
  const missing = "Not configured";
  return (
    <>
      {(["pricePaise", "costPaise", "gstPercent"] as const).map((key) => (
        <TableCell key={key} className="align-top">
          {rows.map((p, i) => {
            const value = p[key];
            const indicative = "isPlaceholder" in p && p.isPlaceholder;
            return (
              <div key={i} className="whitespace-nowrap leading-7">
                {key === "pricePaise" && "active" in p && (
                  <span className="mr-2 text-xs text-muted-foreground">
                    {p.name}
                    {!p.active ? " (inactive)" : ""}
                  </span>
                )}
                {value == null
                  ? missing
                  : key === "gstPercent"
                    ? value + "%"
                    : key === "costPaise"
                      ? money(value / 100)
                      : indicative
                        ? "Indicative"
                        : p.gstPercent == null
                          ? missing
                          : money(
                              (value +
                                Math.round((value * p.gstPercent) / 100)) /
                                100,
                            )}
              </div>
            );
          })}
        </TableCell>
      ))}
    </>
  );
}
export function ServiceManager({
  create = true,
  modify = true,
}: { create?: boolean; modify?: boolean } = {}) {
  const scope = useScope();

  const [options, setOptions] = useState<IntegrationOption[]>([]);
  const [services, update] = useState<Service[]>([]);
  const [templates, setTemplates] = useState<BuiltInServiceTemplate[]>([]);
  const { user } = useAuth();
  const [deleting, setDeleting] = useState(false);
  const nextOrder = services.reduce(
    (n, s) => Math.max(n, s.displayOrder + 1),
    1,
  );
  const duplicate = (s: Service) =>
    services.some(
      (other) => other._id !== s._id && other.displayOrder === s.displayOrder,
    );
  async function remove(s: Service) {
    if (
      deleting ||
      !window.confirm(
        'Delete "' +
          s.name +
          '"? This removes it from the catalogue and stops new purchases. Existing purchases and payment history will be retained.',
      )
    )
      return;
    clear();
    setDeleting(true);
    try {
      await apiRequest(
        "/api/admin/services/" +
          s._id +
          "?confirm=" +
          encodeURIComponent(s.code),
        { method: "DELETE" },
      );
      update((old) => old.filter((x) => x._id !== s._id));
      scope.refresh();
      notice(s.name + " deleted.");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Unable to delete service.");
    } finally {
      setDeleting(false);
    }
  }
  const [choosing, choose] = useState(false);
  const missing = templates.filter(
    (template) => !services.some((s) => s.code === template.code),
  );
  const [editing, edit] = useState<Service | null>(null);
  const [loading, load] = useState(true);
  const [error, fail] = useState("");
  const [message, notice] = useState("");
  useEffect(() => {
    if (!loading) return;
    let active = true;
    getAdminCatalog()
      .then((data) => {
        if (active) {
          update(data.services);
          setOptions(data.integrationOptions ?? []);
          setTemplates(data.builtInTemplates ?? []);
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
            Control service availability and visibility.
          </p>
        </div>
        {create && !editing && !choosing && (
          <Button
            disabled={loading}
            onClick={() => {
              clear();
              if (missing.length) choose(true);
              else edit({ ...blank, displayOrder: nextOrder });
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
      {choosing ? (
        <section className="space-y-4 rounded-xl border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-bold">Add Service</h2>
          <p className="text-sm text-muted-foreground">
            Choose a custom service or explicitly add a missing built-in
            service.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                choose(false);
                edit({ ...blank, displayOrder: nextOrder });
              }}
            >
              Custom service
            </Button>
            {missing.map((template) => (
              <Button
                key={template.code}
                type="button"
                variant="outline"
                onClick={() => {
                  choose(false);
                  edit({
                    ...blank,
                    ...template,
                    builtIn: true,
                    webVisible: false,
                    mobileVisible: false,
                  });
                }}
              >
                {template.name}
              </Button>
            ))}
          </div>
          <Button type="button" variant="ghost" onClick={() => choose(false)}>
            Cancel
          </Button>
        </section>
      ) : editing ? (
        <ServiceEditor
          key={editing._id || editing.code || "new"}
          initial={editing}
          services={services}
          cancel={() => {
            clear();
            edit(null);
            load(true);
            scope.refresh();
          }}
          saved={(service, pricingSaved) => {
            scope.refresh();
            update((old) =>
              [...old.filter((s) => s._id !== service._id), service].sort(
                (a, b) =>
                  a.displayOrder - b.displayOrder ||
                  a.name.localeCompare(b.name),
              ),
            );
            edit(null);
            notice(
              service.name +
                (pricingSaved ? " pricing saved." : " service details saved."),
            );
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
                    "Final selling price",
                    "Cost to Wahano",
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
                      <p className="text-xs text-muted-foreground">
                        {s.serviceType === "combo"
                          ? "Combo · " + s.comboItems?.length + " services"
                          : (options.find((o) => o.workflow === s.integration)
                              ?.label ??
                            (s.serviceType === "third_party"
                              ? "Provider not connected"
                              : "No automatic activation"))}
                      </p>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {s.code}
                    </TableCell>
                    <PricingCells service={s} />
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
                    <TableCell>
                      {s.displayOrder}
                      {duplicate(s) && (
                        <span className="block text-xs text-danger">
                          Duplicate
                        </span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        {modify && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              clear();
                              edit(
                                duplicate(s)
                                  ? { ...s, displayOrder: nextOrder }
                                  : s,
                              );
                            }}
                          >
                            <Pencil />
                            Edit
                          </Button>
                        )}
                        {user?.role === "admin" && !s.builtIn && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-danger"
                            disabled={deleting}
                            onClick={() => void remove(s)}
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
        </div>
      )}
    </div>
  );
}

function ServiceEditor({
  services,
  initial,
  cancel,
  saved,
}: {
  services: Service[];
  initial: Service;
  cancel: () => void;
  saved: (item: Service, pricingSaved: boolean) => void;
}) {
  const [item, set] = useState(initial);
  const creatingBuiltIn = !!initial.builtIn && !initial._id;
  const { user } = useAuth();
  const pricing = useServiceTerms(
    initial,
    user?.role === "admin" || !!user?.reviewPermissions?.includes("pricing"),
  );
  const [persisted, remember] = useState(initial);
  const [manual, mark] = useState({
    code: !!initial._id || !!initial.builtIn,
    slug: !!initial._id || !!initial.builtIn,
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
      });
      return;
    }
    if (k === "code" || k === "slug") mark({ ...manual, [k]: true });
    set({ ...item, [k]: k === "code" ? value.toUpperCase() : value });
  }
  const [iconBusy, setIconBusy] = useState(false);
  const [busy, lock] = useState(false);
  const [error, fail] = useState("");
  return (
    <form
      className="space-y-5 rounded-xl border bg-card p-5 shadow-sm"
      onSubmit={async (e) => {
        e.preventDefault();
        if (busy || iconBusy || pricing.saving) return;
        if (
          services.some(
            (s) => s._id !== item._id && s.displayOrder === item.displayOrder,
          )
        ) {
          fail(
            "This display order is already in use. Choose a different number.",
          );
          return;
        }
        if (!item.serviceType) {
          fail("Choose a service type.");
          return;
        }
        if (
          item.serviceType === "combo" &&
          (item.comboItems?.length ?? 0) < 2
        ) {
          fail("Choose at least two different services for this combo.");
          return;
        }
        try {
          if (!creatingBuiltIn) pricing.validatePricing();
        } catch (err) {
          fail(err instanceof Error ? err.message : "Check pricing fields.");
          return;
        }
        if (!creatingBuiltIn && !pricing.confirmPrice()) return;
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
          const pricingSaved = creatingBuiltIn
            ? false
            : !!(await pricing.savePlan());
          if (!metadataSaved && !pricingSaved) {
            fail(
              "No changes saved. Enter or confirm pricing, or edit service details.",
            );
            lock(false);
            return;
          }
          saved(result, pricingSaved);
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
          {creatingBuiltIn
            ? "Create the missing service inactive, then configure its plans and availability. Existing linked records are not reassigned."
            : item.builtIn
              ? "Select a plan to manage its price and validity."
              : item._id
                ? "Changing the slug changes the public URL."
                : "Enter a name to suggest a code and slug. You can edit either field."}
        </p>
      </div>
      <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
        <fieldset className="space-y-2 sm:col-span-2">
          <legend className="text-sm font-medium">Service type *</legend>
          <div className="flex flex-wrap gap-5">
            {(["third_party", "wahano", "combo"] as const).map((type) => (
              <label className="flex items-center gap-2 text-sm" key={type}>
                <input
                  type="radio"
                  name="serviceType"
                  value={type}
                  required
                  disabled={
                    !!item.builtIn ||
                    (!!initial._id &&
                      (initial.serviceType === "combo" || type === "combo"))
                  }
                  checked={item.serviceType === type}
                  onChange={() =>
                    set({
                      ...item,
                      serviceType: type,
                      comboItems: [],
                      integration: null,
                      badgeRequests: false,
                      externalServiceId: "",
                      purchaseEnabled: false,
                    })
                  }
                />
                {type === "third_party"
                  ? "Third Party Service"
                  : type === "combo"
                    ? "Combo Service"
                    : "WAHANO Service"}
              </label>
            ))}
          </div>
          {item.serviceType && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {item.serviceType === "combo" && (
                <fieldset className="sm:col-span-2 space-y-3 rounded-xl border p-4">
                  <legend className="px-1 text-sm font-medium">
                    Included services
                  </legend>
                  <p className="text-xs text-muted-foreground">
                    Choose at least two services. Inactive services pause combo
                    sales.
                  </p>
                  {services
                    .filter(
                      (s) => s.serviceType !== "combo" && s._id !== item._id,
                    )
                    .map((s) => {
                      const items = item.comboItems ?? [],
                        selected = items.find((i) => i.serviceId === s._id);
                      return (
                        <label
                          key={s._id}
                          className="flex items-center gap-3 text-sm"
                        >
                          <input
                            type="checkbox"
                            checked={!!selected}
                            onChange={(e) =>
                              set({
                                ...item,
                                comboItems: e.target.checked
                                  ? [...items, { serviceId: s._id }]
                                  : items.filter((i) => i !== selected),
                              })
                            }
                          />
                          {s.name}
                          <span
                            className={
                              "rounded-full px-2 py-1 text-xs font-medium " +
                              (s.isActive
                                ? "bg-success-50 text-success-800"
                                : "bg-muted text-muted-foreground")
                            }
                          >
                            {s.isActive ? "Active" : "Inactive"}
                          </span>
                        </label>
                      );
                    })}
                </fieldset>
              )}
              {item.serviceType === "third_party" && (
                <label className="grid gap-1 text-sm">
                  Service ID
                  <Input
                    maxLength={100}
                    value={item.externalServiceId ?? ""}
                    placeholder="Provider service ID, if assigned"
                    onChange={(e) =>
                      set({ ...item, externalServiceId: e.target.value })
                    }
                  />
                  <span className="text-xs text-muted-foreground">
                    Use the provider’s service identifier. Keep product IDs and
                    API credentials separate.
                  </span>
                </label>
              )}
            </div>
          )}
        </fieldset>
        {(
          ["name", "code", "slug", "description", "icon", "image"] as const
        ).map((k) =>
          k === "icon" ? (
            <IconPicker
              key={k}
              endpoint="/api/admin/service-icons"
              value={item.icon ?? ""}
              busy={iconBusy}
              setBusy={setIconBusy}
              onChange={(icon) => set((prev) => ({ ...prev, icon }))}
            />
          ) : (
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
              {k === "image" ? <ImageHint kind="webCard" /> : null}
            </label>
          ),
        )}
        {!creatingBuiltIn && pricing.editor}
        {!creatingBuiltIn && pricing.historyPath && (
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
            disabled={creatingBuiltIn}
            onChange={(e) => set({ ...item, isActive: e.target.checked })}
          />
          Active service
        </label>

        {(
          [
            ["webVisible", "Show on website"],
            ["mobileVisible", "Show on mobile app"],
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
          disabled={busy || pricing.saving}
          onClick={cancel}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={busy || iconBusy || pricing.saving}>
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
