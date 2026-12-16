import { getServices, type Service } from "@/shared/api/serviceMaster";
import {
  AdminSearch,
  PagedList,
} from "@/features/admin/components/AdminControls";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/shared/components/ui/sheet";
import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleAlert, Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Alert, AlertDescription } from "@/shared/components/ui/alert";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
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
  getCoupons,
  updateCouponStatus,
  type AdminCoupon,
  type CouponStatus,
} from "@/shared/api/couponService";
import { ROLE_LABELS } from "@/shared/types/auth";

export const Route = createFileRoute("/admin/coupons/")({
  component: AdminCouponsPage,
});

const STATUS_BADGE_CLASS: Record<CouponStatus, string> = {
  active: "border-success-300 bg-success-50 text-success-800",
  inactive: "border-danger-300 bg-danger-50 text-danger-800",
};

const formatRupees = (amount: number | null | undefined): string =>
  `₹${(amount ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

function AdminCouponsPage() {
  const [services, setServices] = useState<Service[]>([]),
    [query, setQuery] = useState(""),
    [kind, setKind] = useState(""),
    [status, setStatus] = useState(""),
    [service, setService] = useState(""),
    [selected, setSelected] = useState("");
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Coupon whose status is being saved right now
  const [savingId, setSavingId] = useState<string | null>(null);

  const loadCoupons = useCallback(async () => {
    try {
      const [list, options] = await Promise.all([
        getCoupons(),
        getServices(true),
      ]);
      setCoupons(list);
      setServices(options);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load coupons.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCoupons();
  }, [loadCoupons]);

  const handleStatusChange = async (
    coupon: AdminCoupon,
    status: CouponStatus,
  ) => {
    if (savingId || coupon.status === status) return;

    setSavingId(coupon._id);
    setError("");

    try {
      const updated = await updateCouponStatus(coupon._id, status);

      setCoupons((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    } finally {
      setSavingId(null);
    }
  };

  const detail = coupons.find((c) => c._id === selected);
  const applies = (c: AdminCoupon, x: Service) =>
    c.allServices ||
    (c.serviceIds.length
      ? c.serviceIds.includes(x._id)
      : x.code === "SAFAR_SURAKSHA");
  const scope = (c: AdminCoupon) =>
    c.allServices
      ? "All services"
      : services
          .filter((x) => applies(c, x))
          .map((x) => x.name)
          .join(", ") || "Unavailable";
  const state = (c: AdminCoupon) =>
    c.expired
      ? "Expired"
      : c.status === "inactive" || (c.partnerId && c.agent?.status !== "active")
        ? "Inactive"
        : c.maxUses && c.uses >= c.maxUses
          ? "Exhausted"
          : "Active";
  const rows = coupons.filter(
    (c) =>
      (!kind || (c.agent?.role ?? "admin") === kind) &&
      (!status || state(c) === status) &&
      (!service || services.some((x) => x._id === service && applies(c, x))) &&
      [c.code, c.agent?.name ?? "Admin"]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const active = rows.filter((c) => state(c) === "Active").length;
  const sum = (key: "uses" | "totalEarned" | "totalDiscount") =>
    rows.reduce((n, c) => n + c[key], 0);
  const field =
    "h-10 min-w-0 max-w-full rounded-lg border bg-surface px-2 text-sm";
  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Coupons</h1>
      </div>

      {error && (
        <Alert variant="destructive">
          <CircleAlert />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Object.entries({
          "Total coupons": rows.length,
          Active: active,
          "Inactive / unavailable": rows.length - active,
          "Confirmed uses": sum("uses"),
          "Total discount": formatRupees(sum("totalDiscount")),
          Commission: formatRupees(sum("totalEarned")),
        }).map(([k, v], i) => (
          <article
            key={k}
            className={
              "rounded-xl border p-3 shadow-sm " +
              (i ? "bg-surface" : "bg-primary text-primary-foreground")
            }
          >
            <p className="text-xs opacity-80">{k}</p>
            <strong className="mt-1 block break-words text-lg">
              {isLoading ? "—" : v}
            </strong>
          </article>
        ))}
      </div>
      {detail && (
        <Sheet
          open
          onOpenChange={(open) => {
            if (!open) setSelected("");
          }}
        >
          <SheetContent className="w-full space-y-5 overflow-y-auto">
            <SheetTitle>{detail.code}</SheetTitle>
            <SheetDescription>
              {detail.agent?.name ?? "Admin"} · {state(detail)}
            </SheetDescription>
            <dl className="space-y-3 text-sm">
              {Object.entries({
                Services: scope(detail),
                "Customer discount": formatRupees(detail.discountAmount),
                "Valid through (IST)": detail.expiresOn ?? "No expiry",
                "Total uses": detail.maxUses ?? "Unlimited",
                "Uses per mobile": detail.perCustomer ?? "Unlimited",
                "Confirmed uses": detail.uses,
                "Discount given": formatRupees(detail.totalDiscount),
                "Commission earned": formatRupees(detail.totalEarned),
                Created: formatDate(detail.createdAt),
              }).map(([k, v]) => (
                <div
                  className="flex justify-between gap-3 border-b pb-2"
                  key={k}
                >
                  <dt>{k}</dt>
                  <dd className="text-right font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <Button asChild>
              <Link to="/admin/coupon-usage" search={{ coupon: detail._id }}>
                View usage history
              </Link>
            </Button>
          </SheetContent>
        </Sheet>
      )}
      <Card>
        <CardHeader>
          <div className="flex flex-row items-center justify-between gap-3">
            <CardTitle>
              All coupons{" "}
              {!isLoading && (
                <span className="font-normal text-muted-foreground">
                  ({coupons.length})
                </span>
              )}
            </CardTitle>

            <Button asChild>
              <Link to="/admin/coupons/new">
                <Plus />
                Add coupon
              </Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-3">
            <div className="w-full sm:w-64">
              <AdminSearch
                value={query}
                onChange={setQuery}
                placeholder="Coupon code or partner"
              />
            </div>
            <select
              className={field}
              aria-label="Category"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="">All categories</option>
              <option value="admin">Admin</option>
              <option value="on_role_agent">Agent</option>
              <option value="off_role_agent">Wahano Franchise</option>
            </select>
            <select
              className={field}
              aria-label="Filter service"
              value={service}
              onChange={(e) => setService(e.target.value)}
            >
              <option value="">All services</option>
              {services.map((x) => (
                <option key={x._id} value={x._id}>
                  {x.name}
                </option>
              ))}
            </select>
            <select
              className={field}
              aria-label="Filter status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">All statuses</option>
              <option>Active</option>
              <option>Inactive</option>
              <option>Expired</option>
              <option>Exhausted</option>
            </select>
          </div>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2, 3].map((row) => (
                <Skeleton key={row} className="h-12 w-full bg-muted" />
              ))}
            </div>
          ) : coupons.length === 0 ? (
            <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed">
              <p className="text-sm text-muted-foreground">
                No coupons yet. Click “Add coupon” to create one.
              </p>
            </div>
          ) : (
            <PagedList
              rows={rows}
              key={JSON.stringify([query, service, status, kind])}
              empty="No matching coupons"
            >
              {(list, offset) => (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Services</TableHead>
                      <TableHead>Coupon code</TableHead>
                      <TableHead>Owner</TableHead>

                      <TableHead className="text-right">Discount</TableHead>
                      <TableHead className="text-right">Times used</TableHead>
                      <TableHead className="text-right">Commission</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {list.map((coupon, index) => {
                      const isSaving = savingId === coupon._id;

                      return (
                        <TableRow key={coupon._id}>
                          <TableCell className="text-muted-foreground">
                            {offset + index + 1}
                          </TableCell>

                          <TableCell className="max-w-44 text-sm text-muted-foreground">
                            {scope(coupon)}
                          </TableCell>

                          <TableCell className="font-mono font-semibold">
                            <button
                              className="text-primary underline"
                              onClick={() => setSelected(coupon._id)}
                            >
                              {coupon.code}
                            </button>
                          </TableCell>

                          <TableCell className="min-w-36 font-medium">
                            {coupon.agent?.name ?? (
                              <span className="font-semibold">
                                {coupon.partnerId ? "Former partner" : "Admin"}
                              </span>
                            )}
                            <small className="block text-muted-foreground">
                              {coupon.agent
                                ? ROLE_LABELS[coupon.agent.role]
                                : coupon.partnerId
                                  ? "Unavailable"
                                  : ""}
                            </small>{" "}
                          </TableCell>

                          <TableCell className="whitespace-nowrap text-right">
                            {formatRupees(coupon.discountAmount)}
                          </TableCell>

                          <TableCell className="text-right">
                            {coupon.uses}
                            {coupon.maxUses ? " / " + coupon.maxUses : ""}
                          </TableCell>

                          <TableCell className="whitespace-nowrap text-right font-semibold">
                            {formatRupees(coupon.totalEarned)}
                          </TableCell>

                          <TableCell>
                            <Badge
                              variant="outline"
                              className={`capitalize ${STATUS_BADGE_CLASS[state(coupon) === "Active" ? "active" : "inactive"]}`}
                            >
                              {state(coupon)}
                            </Badge>
                          </TableCell>

                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isSaving || savingId !== null}
                                onClick={() =>
                                  void handleStatusChange(
                                    coupon,
                                    coupon.status === "active"
                                      ? "inactive"
                                      : "active",
                                  )
                                }
                              >
                                {coupon.status === "active"
                                  ? "Deactivate"
                                  : "Activate"}
                              </Button>{" "}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelected(coupon._id)}
                              >
                                Details
                              </Button>
                              {/* Edit: opens the pre-filled edit form for this coupon */}
                              <Button asChild size="sm" variant="outline">
                                <Link
                                  to="/admin/coupons/$id/edit"
                                  params={{ id: coupon._id }}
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
            </PagedList>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
