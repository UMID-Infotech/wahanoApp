//
// /admin/agents — every agent (on-role + off-role) with an "Add agent" button and a "Filter"
// button above the table. Filters can be combined: status + role + state + city (all optional).
// Agents who registered from /safar-suraksha/become-agent start as "inactive"; the Action column
// lets the admin switch each agent between Active and Inactive, or Edit the agent
// (opens /admin/agents/:id/edit).
import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleAlert, Pencil, Plus, SlidersHorizontal } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/components/ui/table";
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
import { ROLE_LABELS, type UserStatus } from "@/shared/types/auth";

export const Route = createFileRoute("/admin/agents/")({
  component: AdminAgentsPage,
});

interface Filters {
  status: "all" | AgentStatus;
  role: "all" | AgentRole;
  state: string; // "" = any state
  city: string; // "" = any city (only usable once a state is chosen)
}

const NO_FILTERS: Filters = { status: "all", role: "all", state: "", city: "" };

const STATUS_FILTER_OPTIONS: Array<{
  value: Filters["status"];
  label: string;
}> = [
  { value: "all", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const ROLE_FILTER_OPTIONS: Array<{ value: Filters["role"]; label: string }> = [
  { value: "all", label: "All roles" },
  { value: "on_role_agent", label: "On-role" },
  { value: "off_role_agent", label: "Off-role" },
];

const STATUS_OPTIONS: Array<{ value: AgentStatus; label: string }> = [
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

function AdminAgentsPage() {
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
    filters.role !== "all",
    filters.state !== "",
    filters.city !== "",
  ].filter(Boolean).length;

  // Every chosen filter has to match (status AND role AND state AND city)
  // "Inactive" also covers any other non-active status (pending / suspended)
  const visibleAgents = agents.filter((agent) => {
    if (filters.status === "active" && agent.status !== "active") return false;
    if (filters.status === "inactive" && agent.status === "active")
      return false;
    if (filters.role !== "all" && agent.role !== filters.role) return false;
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
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agents</h1>
        <p className="mt-1 text-muted-foreground">
          All on-role and off-role agents. New registrations from the Wahano
          Safar Suraksha page start as inactive — set them to active once
          approved.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-row flex-wrap items-center justify-between gap-3">
            <CardTitle>
              {activeFilterCount > 0 ? "Filtered agents" : "All agents"}{" "}
              {!isLoading && (
                <span className="font-normal text-muted-foreground">
                  (
                  {activeFilterCount > 0
                    ? `${visibleAgents.length} of ${agents.length}`
                    : agents.length}
                  )
                </span>
              )}
            </CardTitle>

            <div className="flex items-center gap-2">
              {/* Filter button: opens a panel where several filters can be combined */}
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
                    <SheetTitle>Filter agents</SheetTitle>
                    <SheetDescription>
                      Choose one or more filters. Agents must match all of them.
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
                      <Label htmlFor="filter-role">Role</Label>
                      <select
                        id="filter-role"
                        value={filters.role}
                        onChange={(e) =>
                          updateFilter(
                            "role",
                            e.target.value as Filters["role"],
                          )
                        }
                        className={selectClass}
                      >
                        {ROLE_FILTER_OPTIONS.map((option) => (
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
                          {filters.state
                            ? "All cities"
                            : "Select a state first"}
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
                    <Button
                      type="button"
                      onClick={() => setIsFilterOpen(false)}
                    >
                      Show {visibleAgents.length}{" "}
                      {visibleAgents.length === 1 ? "agent" : "agents"}
                    </Button>
                  </SheetFooter>
                </SheetContent>
              </Sheet>

              {/* Add button: goes to the "add agent" form page */}
              <Button asChild>
                <Link to="/admin/agents/new">
                  <Plus />
                  Add agent
                </Link>
              </Button>
            </div>
          </div>

          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Filters:</span>
              {filters.status !== "all" && (
                <Badge variant="secondary" className="capitalize">
                  {filters.status}
                </Badge>
              )}
              {filters.role !== "all" && (
                <Badge variant="secondary">{ROLE_LABELS[filters.role]}</Badge>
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

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-12 w-full bg-muted" />
              ))}
            </div>
          ) : visibleAgents.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                {agents.length === 0
                  ? "No agents yet. Click “Add agent” to create one."
                  : "No agents match these filters."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Contact number</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Coupon</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-64 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {visibleAgents.map((agent, index) => {
                  const isSaving = savingId === agent._id;

                  return (
                    <TableRow key={agent._id}>
                      <TableCell className="text-muted-foreground">
                        {index + 1}
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {formatDate(agent.createdAt)}
                      </TableCell>

                      <TableCell className="min-w-36 font-medium">
                        {agent.name}
                      </TableCell>

                      <TableCell>
                        <a
                          href={`mailto:${agent.email}`}
                          className="text-sm underline-offset-4 hover:underline"
                        >
                          {agent.email}
                        </a>
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {agent.phone ? (
                          <a
                            href={`tel:+91${agent.phone}`}
                            className="text-sm underline-offset-4 hover:underline"
                          >
                            +91 {agent.phone}
                          </a>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {ROLE_LABELS[agent.role]}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {agent.state || "—"}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {agent.city || "—"}
                      </TableCell>

                      <TableCell className="whitespace-nowrap">
                        {agent.coupon ? (
                          <div className="leading-tight">
                            <span className="font-mono font-semibold">
                              {agent.coupon.code}
                            </span>
                            <span className="block text-xs text-muted-foreground">
                              {formatRupees(agent.coupon.discountAmount)}{" "}
                              discount
                              {agent.coupon.status === "inactive"
                                ? " · inactive"
                                : ""}
                            </span>
                          </div>
                        ) : (
                          "—"
                        )}
                      </TableCell>

                      <TableCell className="min-w-56 max-w-xs text-muted-foreground">
                        {agent.message ? (
                          <span className="line-clamp-2" title={agent.message}>
                            {agent.message}
                          </span>
                        ) : (
                          "—"
                        )}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`capitalize ${STATUS_BADGE_CLASS[agent.status]}`}
                        >
                          {agent.status}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <div
                            className="inline-flex gap-1"
                            role="group"
                            aria-label={`Update status for ${agent.name}`}
                          >
                            {STATUS_OPTIONS.map((option) => (
                              <Button
                                key={option.value}
                                type="button"
                                size="sm"
                                variant={
                                  agent.status === option.value
                                    ? "default"
                                    : "outline"
                                }
                                aria-pressed={agent.status === option.value}
                                disabled={isSaving || savingId !== null}
                                onClick={() =>
                                  void handleStatusChange(agent, option.value)
                                }
                              >
                                {option.label}
                              </Button>
                            ))}
                          </div>

                          {/* Edit: opens the pre-filled edit form for this agent */}
                          <Button asChild size="sm" variant="outline">
                            <Link
                              to="/admin/agents/$id/edit"
                              params={{ id: agent._id }}
                            >
                              <Pencil />
                              Edit
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
