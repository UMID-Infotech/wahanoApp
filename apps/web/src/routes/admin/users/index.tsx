import { PagedList } from "@/features/admin/components/AdminControls";
//
// /admin/users — every user of every role (admin, on-role agent, off-role agent, driver) with a
// "Filter" button above the table (same panel as /admin/agents). Filters can be combined:
// role + name (both optional). The Action column has Edit (opens /admin/users/:id/edit,
// where the password can be changed too) and Delete (asks for confirmation first).
import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleAlert, Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/ui/alert-dialog";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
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
import { useAuth } from "@/shared/context/AuthContext";
import { deleteUser, getUsers, type AdminUser } from "@/shared/api/userService";
import { ROLE_LABELS, type Role, type UserStatus } from "@/shared/types/auth";

export const Route = createFileRoute("/admin/users/")({
  component: AdminUsersPage,
});

interface Filters {
  role: "all" | Role;
  name: string; // "" = any name
}

const NO_FILTERS: Filters = { role: "all", name: "" };

const ROLE_FILTER_OPTIONS: Array<{ value: Filters["role"]; label: string }> = [
  { value: "all", label: "All roles" },
  { value: "admin", label: ROLE_LABELS.admin },
  { value: "on_role_agent", label: "Agent" },
  { value: "off_role_agent", label: "Franchise" },
  { value: "driver", label: ROLE_LABELS.driver },
];

const STATUS_BADGE_CLASS: Record<UserStatus, string> = {
  active: "border-success-300 bg-success-50 text-success-800",
  inactive: "border-danger-300 bg-danger-50 text-danger-800",
  pending: "border-warning-300 bg-warning-50 text-warning-800",
  suspended: "border-danger-300 bg-danger-50 text-danger-800",
};

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function AdminUsersPage() {
  const { user: currentAdmin } = useAuth();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // User waiting for the "Yes, delete" confirmation
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setUsers(await getUsers());
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const trimmedName = filters.name.trim().toLowerCase();

  // How many filters are switched on (shown on the Filter button)
  const activeFilterCount = [filters.role !== "all", trimmedName !== ""].filter(
    Boolean,
  ).length;

  // Every chosen filter has to match (role AND name)
  const visibleUsers = users.filter((user) => {
    if (filters.role !== "all" && user.role !== filters.role) return false;
    if (trimmedName && !user.name.toLowerCase().includes(trimmedName))
      return false;

    return true;
  });

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete || isDeleting) return;

    setIsDeleting(true);
    setError("");

    try {
      await deleteUser(userToDelete._id);

      setUsers((current) =>
        current.filter((item) => item._id !== userToDelete._id),
      );
      setUserToDelete(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete the user.",
      );
      setUserToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Users</h1>
        <p className="mt-1 text-muted-foreground">
          All accounts including admins, agents, franchises and drivers.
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
              {activeFilterCount > 0 ? "Filtered users" : "All users"}{" "}
              {!isLoading && (
                <span className="font-normal text-muted-foreground">
                  (
                  {activeFilterCount > 0
                    ? `${visibleUsers.length} of ${users.length}`
                    : users.length}
                  )
                </span>
              )}
            </CardTitle>

            {/* Filter button: opens a panel where role and name can be combined */}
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
                  <SheetTitle>Filter users</SheetTitle>
                  <SheetDescription>
                    Choose one or more filters. Users must match all of them.
                  </SheetDescription>
                </SheetHeader>

                <div className="flex-1 space-y-5 overflow-y-auto py-6">
                  <div className="space-y-2 space-x-2">
                    <Label htmlFor="filter-role">Role</Label>
                    <select
                      id="filter-role"
                      value={filters.role}
                      onChange={(e) =>
                        updateFilter("role", e.target.value as Filters["role"])
                      }
                      className="{selectClass}"
                    >
                      {ROLE_FILTER_OPTIONS.map((option) => (
                        <option
                          className="bg-surface"
                          key={option.value}
                          value={option.value}
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="filter-name">Name</Label>
                    <Input
                      id="filter-name"
                      value={filters.name}
                      onChange={(e) => updateFilter("name", e.target.value)}
                      placeholder="Search by user name"
                      autoComplete="off"
                    />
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
                    Show {visibleUsers.length}{" "}
                    {visibleUsers.length === 1 ? "user" : "users"}
                  </Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>

          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Filters:</span>
              {filters.role !== "all" && (
                <Badge variant="secondary">{ROLE_LABELS[filters.role]}</Badge>
              )}
              {trimmedName && (
                <Badge variant="secondary">Name: {filters.name.trim()}</Badge>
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
          ) : visibleUsers.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                {users.length === 0
                  ? "No users yet."
                  : "No users match these filters."}
              </p>
            </div>
          ) : (
            <PagedList
              rows={visibleUsers}
              key={JSON.stringify(filters)}
              empty="No users found"
            >
              {(rows, offset) => (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Registered</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Contact number</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last login</TableHead>
                      <TableHead className="w-48 text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {rows.map((user, index) => {
                      const isSelf = currentAdmin?.id === user._id;

                      return (
                        <TableRow key={user._id}>
                          <TableCell className="text-muted-foreground">
                            {offset + index + 1}
                          </TableCell>

                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                            {formatDate(user.createdAt)}
                          </TableCell>

                          <TableCell className="min-w-36 font-medium">
                            {user.name}
                            {isSelf && (
                              <span className="ml-2 text-xs font-normal text-muted-foreground">
                                (you)
                              </span>
                            )}
                          </TableCell>

                          <TableCell>
                            <a
                              href={`mailto:${user.email}`}
                              className="text-sm underline-offset-4 hover:underline"
                            >
                              {user.email}
                            </a>
                          </TableCell>

                          <TableCell className="whitespace-nowrap">
                            {user.phone ? (
                              <a
                                href={`tel:+91${user.phone}`}
                                className="text-sm underline-offset-4 hover:underline"
                              >
                                +91 {user.phone}
                              </a>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>

                          <TableCell className="whitespace-nowrap">
                            {user.role === "on_role_agent"
                              ? "Agent"
                              : user.role === "off_role_agent"
                                ? "Franchise"
                                : ROLE_LABELS[user.role]}
                          </TableCell>

                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`capitalize ${STATUS_BADGE_CLASS[user.status]}`}
                            >
                              {user.status}
                            </Badge>
                          </TableCell>

                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                            {user.lastLogin
                              ? formatDate(user.lastLogin)
                              : "Never"}
                          </TableCell>

                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-2">
                              {/* Edit: opens the pre-filled edit page (password can be changed there) */}
                              <Button asChild size="sm" variant="outline">
                                <Link
                                  to="/admin/users/$id/edit"
                                  params={{ id: user._id }}
                                >
                                  <Pencil />
                                  Edit
                                </Link>
                              </Button>

                              {/* Delete: asks for confirmation first. Not possible for your own account. */}
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                className="text-paper"
                                disabled={isSelf}
                                title={
                                  isSelf
                                    ? "You cannot delete your own account"
                                    : undefined
                                }
                                onClick={() => setUserToDelete(user)}
                              >
                                <Trash2 />
                                Delete
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </PagedList>
          )}
        </CardContent>
      </Card>

      <AlertDialog
        open={userToDelete !== null}
        onOpenChange={(open) => !open && !isDeleting && setUserToDelete(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this user?</AlertDialogTitle>
            <AlertDialogDescription>
              {userToDelete?.name} (
              {userToDelete ? ROLE_LABELS[userToDelete.role] : ""}) will be
              permanently removed and will no longer be able to log in. Sold
              plans and payment records are kept. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            {/* Plain Button (not AlertDialogAction) so the dialog stays open while the request runs */}
            <Button
              variant="destructive"
              className="text-paper"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Yes, delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
