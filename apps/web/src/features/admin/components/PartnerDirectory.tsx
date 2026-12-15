import { AdminSearch, ConfirmAction, PagedList } from "./AdminControls";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/shared/components/ui/dropdown-menu";
import { Link } from "@tanstack/react-router";
import {
  CircleAlert,
  MoreHorizontal,
  Pencil,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/components/ui/card";
import { Label } from "@/shared/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/components/ui/sheet";
import { Skeleton } from "@/shared/components/ui/skeleton";
import {
  INDIA_STATES,
  getCitiesForState,
} from "@/shared/data/indiaStatesCities";
import {
  getAgents,
  updateAgentStatus,
  type AdminAgent,
  type AgentRole,
  type AgentStatus,
} from "@/shared/api/agentService";
import { type UserStatus } from "@/shared/types/auth";

interface Filters {
  status: "all" | AgentStatus;

  state: string; // "" = any state
  city: string; // "" = any city (only usable once a state is chosen)
}

const NO_FILTERS: Filters = { status: "all", state: "", city: "" };

const STATUS_FILTER_OPTIONS: Array<{
  value: Filters["status"];
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const STATUS_BADGE_CLASS: Record<UserStatus, string> = {
  active: "border-success-300 bg-success-50 text-success-800",
  inactive: "border-danger-300 bg-danger-50 text-danger-800",
  pending: "border-warning-300 bg-warning-50 text-warning-800",
  suspended: "border-danger-300 bg-danger-50 text-danger-800",
};

// Same look as the Input component, for a native <select>
const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const formatRupees = (amount: number): string =>
  `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export function PartnerDirectory({ role }: { role: AgentRole }) {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(false);
  const [detail, setDetail] = useState<AdminAgent | null>(null);
  const [changing, setChanging] = useState<AdminAgent | null>(null);
  const franchise = role === "off_role_agent";
  const noun = franchise ? "franchise" : "agent";
  const title = franchise ? "Franchises" : "Agents";
  const next = changing?.status === "active" ? "Deactivate" : "Activate";

  const [agents, setAgents] = useState<AdminAgent[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Agent whose status is being saved right now (disables that row's buttons)
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadAgents = useCallback(async () => {
    try {
      setAgents(await getAgents());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load agents.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAgents();
  }, [loadAgents]);

  const cityOptions = useMemo(
    () => getCitiesForState(filters.state),
    [filters.state],
  );

  // How many filters are switched on (shown on the Filter button)
  const activeFilterCount = [
    filters.status !== "all",

    filters.state !== "",
    filters.city !== "",
  ].filter(Boolean).length;

  // Every chosen filter has to match (status AND role AND state AND city)
  // "Inactive" also covers any other non-active status (pending / suspended)
  const visibleAgents = agents.filter((agent) => {
    if (filters.status === "active" && agent.status !== "active") return false;
    if (filters.status === "inactive" && agent.status === "active")
      return false;
    if (!all && agent.role !== role) return false;
    if (
      ![
        agent.name,
        agent.email,
        agent.phone,
        agent.coupon?.code,
        agent.city,
        agent.state,
        agent.message,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
      return false;
    if (filters.state && agent.state !== filters.state) return false;
    if (filters.city && agent.city !== filters.city) return false;

    return true;
  });

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((current) => ({
      ...current,
      [key]: value,
      // A different state means the old city no longer applies
      ...(key === "state" ? { city: "" } : {}),
    }));
  };

  const handleStatusChange = async (agent: AdminAgent, status: AgentStatus) => {
    if (savingId || agent.status === status) return;

    setSavingId(agent._id);
    setError("");

    try {
      const updated = await updateAgentStatus(agent._id, status);

      setAgents((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {all ? "All partners" : title}
          </h1>
          <p className="mt-1 text-sm text-copy-500">
            {all
              ? "Internal team members and external sales partners"
              : franchise
                ? "External sales partners"
                : "Internal sales team"}
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/agents/new" search={{ partner: role }}>
            <Plus />
            Add {noun}
          </Link>
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {(["on_role_agent", "off_role_agent"] as const).map((r) => (
          <Button
            asChild
            key={r}
            variant={!all && r === role ? "default" : "outline"}
          >
            <Link
              to={r === "on_role_agent" ? "/admin/agents" : "/admin/franchises"}
              onClick={() => setAll(false)}
            >
              {r === "on_role_agent" ? "Agents" : "Franchises"}{" "}
              {!isLoading && agents.filter((a) => a.role === r).length}
            </Link>
          </Button>
        ))}
        <Button
          variant={all ? "default" : "outline"}
          onClick={() => setAll(true)}
        >
          All {!isLoading && agents.length}
        </Button>
      </div>
      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="gap-3 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <AdminSearch
              value={query}
              onChange={setQuery}
              placeholder="Search name, phone or coupon"
            />
            <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
              <SheetTrigger asChild>
                <Button type="button" variant="outline">
                  <SlidersHorizontal />
                  Filter
                  {activeFilterCount > 0 && (
                    <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </SheetTrigger>

              <SheetContent className="flex w-full flex-col sm:max-w-sm">
                <SheetHeader>
                  <SheetTitle>Filter partners</SheetTitle>
                  <SheetDescription>
                    Choose one or more filters. All selected filters apply
                    together.
                  </SheetDescription>
                </SheetHeader>

                <div className="flex-1 space-y-5 overflow-y-auto py-6">
                  <div className="space-y-2">
                    <Label htmlFor="filter-status">Status</Label>
                    <select
                      id="filter-status"
                      value={filters.status}
                      onChange={(e) =>
                        updateFilter(
                          "status",
                          e.target.value as Filters["status"],
                        )
                      }
                      className={selectClass}
                    >
                      {STATUS_FILTER_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="filter-state">State</Label>
                    <select
                      id="filter-state"
                      value={filters.state}
                      onChange={(e) => updateFilter("state", e.target.value)}
                      className={selectClass}
                    >
                      <option value="">All states</option>
                      {INDIA_STATES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="filter-city">City</Label>
                    <select
                      id="filter-city"
                      value={filters.city}
                      onChange={(e) => updateFilter("city", e.target.value)}
                      disabled={!filters.state}
                      className={selectClass}
                    >
                      <option value="">
                        {filters.state ? "All cities" : "Select a state first"}
                      </option>
                      {cityOptions.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <SheetFooter className="gap-2 sm:space-x-0">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={activeFilterCount === 0}
                    onClick={() => setFilters(NO_FILTERS)}
                  >
                    Clear all
                  </Button>
                  <Button type="button" onClick={() => setIsFilterOpen(false)}>
                    Show {visibleAgents.length}{" "}
                    {visibleAgents.length === 1 ? "result" : "results"}
                  </Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>{" "}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Filters:</span>
              {filters.status !== "all" && (
                <Badge variant="secondary" className="capitalize">
                  {filters.status}
                </Badge>
              )}
              {filters.state && (
                <Badge variant="secondary">{filters.state}</Badge>
              )}
              {filters.city && (
                <Badge variant="secondary">{filters.city}</Badge>
              )}
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto p-0"
                onClick={() => setFilters(NO_FILTERS)}
              >
                Clear all
              </Button>
            </div>
          )}
        </CardHeader>

        <CardContent className="px-4 pb-4 sm:px-5">
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-12 w-full bg-muted" />
              ))}
            </div>
          ) : (
            <PagedList
              rows={visibleAgents}
              key={JSON.stringify([query, filters, all, role])}
              empty="No partners found. Try another search or clear your filters."
            >
              {(items) => (
                <div>
                  <div className="hidden grid-cols-[2fr_1.15fr_1fr_1fr_7rem_3rem] gap-3 rounded-lg bg-copy-50 px-3 py-3 text-xs font-semibold text-copy-600 xl:grid">
                    <span>Partner</span>
                    <span>Contact</span>
                    <span>Location</span>
                    <span>Coupon</span>
                    <span>Status</span>
                    <span className="sr-only">Actions</span>
                  </div>
                  <ul className="divide-y">
                    {items.map((a) => (
                      <li
                        key={a._id}
                        className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 py-4 text-sm sm:grid-cols-[1.8fr_1fr_auto_auto] xl:grid-cols-[2fr_1.15fr_1fr_1fr_7rem_3rem] xl:px-3"
                      >
                        <div className="col-start-1 row-start-1 min-w-0">
                          <button
                            className="max-w-full truncate text-left font-semibold hover:text-primary hover:underline"
                            onClick={() => setDetail(a)}
                          >
                            {a.name}
                          </button>
                          <span className="ml-2 text-xs text-copy-500">
                            {a.role === "on_role_agent" ? "Agent" : "Franchise"}
                          </span>
                          <a
                            href={"mailto:" + a.email}
                            className="block truncate text-xs text-copy-500 hover:underline"
                          >
                            {a.email}
                          </a>
                        </div>
                        <div className="min-w-0 sm:col-start-2 sm:row-start-1">
                          {a.phone ? (
                            <a
                              className="text-xs hover:underline"
                              href={"tel:+91" + a.phone}
                            >
                              +91 {a.phone}
                            </a>
                          ) : (
                            "—"
                          )}
                          <p className="truncate text-xs text-copy-500 xl:hidden">
                            {[a.city, a.state].filter(Boolean).join(", ")}
                          </p>
                        </div>
                        <div className="hidden min-w-0 xl:col-start-3 xl:row-start-1 xl:block">
                          <p className="truncate">{a.city || "—"}</p>
                          <p className="truncate text-xs text-copy-500">
                            {a.state}
                          </p>
                        </div>
                        <div className="min-w-0 truncate text-xs font-semibold sm:col-span-2 sm:col-start-1 xl:col-span-1 xl:col-start-4 xl:row-start-1">
                          {a.coupon?.code ?? "—"}
                          {a.coupon && (
                            <p className="text-xs font-normal text-copy-500">
                              {formatRupees(a.coupon.discountAmount)} off{" "}
                              {a.coupon.status === "inactive"
                                ? "· inactive"
                                : ""}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={a.status === "active"}
                          aria-label={"Active status for " + a.name}
                          disabled={savingId !== null}
                          onClick={() => setChanging(a)}
                          className="col-start-2 row-start-2 flex items-center gap-1.5 py-2 sm:col-start-3 sm:row-start-1 xl:col-start-5"
                        >
                          <span
                            className={
                              "flex h-5 w-8 shrink-0 items-center rounded-full p-0.5 " +
                              (a.status === "active"
                                ? "justify-end bg-primary"
                                : "bg-copy-400")
                            }
                          >
                            <span className="size-4 rounded-full bg-paper" />
                          </span>
                          <span className="text-xs capitalize">
                            {savingId === a._id ? "Saving…" : a.status}
                          </span>
                        </button>
                        <div className="col-start-2 row-start-1 justify-self-end sm:col-start-4 xl:col-start-6">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label={"Actions for " + a.name}
                              >
                                <MoreHorizontal />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => setDetail(a)}>
                                View details
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link
                                  to="/admin/agents/$id/edit"
                                  params={{ id: a._id }}
                                >
                                  <Pencil />
                                  Edit
                                </Link>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </PagedList>
          )}
        </CardContent>
      </Card>
      <Sheet
        open={!!detail}
        onOpenChange={(open) => {
          if (!open) setDetail(null);
        }}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {detail && (
            <>
              <SheetHeader>
                <SheetTitle>{detail.name}</SheetTitle>
                <SheetDescription>
                  {detail.role === "on_role_agent" ? "Agent" : "Franchise"}
                </SheetDescription>
              </SheetHeader>
              <Badge
                className={
                  "mt-4 capitalize " + STATUS_BADGE_CLASS[detail.status]
                }
              >
                {detail.status}
              </Badge>
              <dl className="my-6 divide-y text-sm">
                {[
                  ["Registered", formatDate(detail.createdAt)],
                  ["Email", detail.email],
                  ["Contact", detail.phone],
                  [
                    "Location",
                    [detail.city, detail.state].filter(Boolean).join(", "),
                  ],
                  ["Coupon", detail.coupon?.code],
                  [
                    "Discount",
                    detail.coupon && formatRupees(detail.coupon.discountAmount),
                  ],
                  ["Message", detail.message],
                ].map(([label, value]) => (
                  <div key={label} className="py-3">
                    <dt className="text-xs text-copy-500">{label}</dt>
                    <dd className="mt-1 break-words">{value || "—"}</dd>
                  </div>
                ))}
              </dl>
              <Button asChild>
                <Link to="/admin/agents/$id/edit" params={{ id: detail._id }}>
                  <Pencil />
                  Edit details
                </Link>
              </Button>
            </>
          )}
        </SheetContent>
      </Sheet>
      {changing && (
        <ConfirmAction
          title={next + " " + changing.name + "?"}
          description={
            changing.status === "active"
              ? "This partner will no longer be able to sign in."
              : "This partner will be able to sign in."
          }
          action={next}
          close={() => setChanging(null)}
          confirm={() =>
            void handleStatusChange(
              changing,
              changing.status === "active" ? "inactive" : "active",
            )
          }
        />
      )}
    </div>
  );
}
