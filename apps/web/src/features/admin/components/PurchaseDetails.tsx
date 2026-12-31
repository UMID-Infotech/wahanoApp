import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/shared/context/AuthContext";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/shared/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/shared/components/ui/sheet";
import { date, money, syncLabel, type Purchase } from "../purchases";
import { ConfirmAction } from "./AdminControls";
import { apiRequest } from "@/shared/api/api";
function Group({
  title,
  items,
}: {
  title: string;
  items: Record<string, string | number | null | undefined>;
}) {
  return (
    <section className="space-y-2">
      <h3 className="font-bold">{title}</h3>
      <dl className="rounded-xl border p-3 text-sm">
        {Object.entries(items).map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 py-1">
            <dt className="shrink-0 text-muted-foreground">{k}</dt>
            <dd className="break-all text-right font-medium">
              {v == null || v === "" ? "—" : v}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export function PurchaseDetails({
  r,
  rows,
  select,
  reload,
  configured,
}: {
  r: Purchase;
  rows: Purchase[];
  select: (id: string) => void;
  reload: () => void;
  configured: boolean;
}) {
  const { user } = useAuth();
  const allowed =
    user?.role === "admin" ||
    (user?.reviewPermissions?.includes("finance") &&
      user.reviewPermissions.includes("profit"));
  const path = "/api/admin/payments/a-" + r.id;
  const financial = useQuery({
    queryKey: ["payments", path],
    queryFn: () =>
      apiRequest<{
        cost?: number;
        estimatedTax?: number;
        gross?: number;
        afterCommission?: number;
      }>(path),
    enabled: !!(
      allowed &&
      r.number &&
      (r.payment === "Paid" || r.payment === "Zero payable")
    ),
    retry: false,
  });
  const details = allowed ? financial.data : undefined;
  const [confirm, setConfirm] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  async function retry() {
    setConfirm(false);
    setBusy(true);
    try {
      const data = await apiRequest<{ result: string }>(
        "/api/admin/purchases/" + r.id + "/retry",
        { method: "POST" },
      );
      setMessage("Registration retry result · " + syncLabel(data.result));
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Unable to retry");
    } finally {
      setBusy(false);
      reload();
    }
  }
  const history = rows.filter(
    (x) =>
      r.customer &&
      x.customer === r.customer &&
      x.id !== r.id &&
      x.status === "confirmed",
  );
  return (
    <Sheet
      open
      onOpenChange={(v) => {
        if (!v) select("");
      }}
    >
      <SheetContent className="w-full space-y-5 overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{r.number ?? r.orderId ?? "Payment attempt"}</SheetTitle>
          <SheetDescription>
            {r.plan} · {date(r.created)} IST
          </SheetDescription>
        </SheetHeader>
        <Group
          title="Customer"
          items={{
            Name: r.name,
            Phone: r.phone,
            Email: r.email,
            Business: r.business,
            "Current vehicle": r.vehicle,
            Type: r.vehicleType,
            Registered: date(r.registered),
            "Account review": r.registration,
            Source: r.source,
            Partner: r.partner,
          }}
        />
        <Group
          title="Payment"
          items={{
            Application: r.status,
            Payment: r.payment,
            "Order ID": r.orderId,
            "Payment ID": r.paymentId,
            "Paid at": date(r.paidAt),
            ...(r.number
              ? {
                  "Plan price": money(r.price),
                  "Coupon code": r.coupon,
                  "Coupon discount": money(r.discount),
                  "Wallet discount": money(r.wallet),
                  "Coins redeemed": r.coins?.redeem,
                  "Taxable amount": money(
                    r.tax != null ? r.total - r.tax : undefined,
                  ),
                  ["GST " + (r.gst ?? "—") + "%"]: money(r.tax),
                }
              : { "Last update": date(r.updated), "Attempt note": r.reason }),
            Payable: money(r.total),
            ...(details
              ? details.cost == null
                ? { "Cost to Wahano": "Cost pending" }
                : {
                    "Cost to Wahano": money(details.cost / 100),
                    "Estimated GST on margin": money(
                      (details.estimatedTax ?? 0) / 100,
                    ),
                    "Gross profit": money((details.gross ?? 0) / 100),
                    "Profit after commission": money(
                      (details.afterCommission ?? 0) / 100,
                    ),
                  }
              : {}),
            "Total paid": money(
              r.payment === "Paid" || r.payment === "Zero payable"
                ? r.total
                : undefined,
            ),
            ...(r.number
              ? {
                  "Coins earned": r.coins?.credit,
                  "Partner commission": money(r.commission),
                }
              : {}),
          }}
        />
        {r.number && (
          <>
            <Group
              title="Lawyered"
              items={{
                Registration: syncLabel(r.sync),
                "User ID": r.lawyeredUser,
                "Plan ID": r.lawyeredPlan,
                Registered: date(r.synced),
                "Sync attempts": r.attempts,
                "Last attempt": date(r.lastAttempt),
                Reason: r.error,
                Activation: r.activation,
                "Validity (days)": r.validity,
                Activated: date(r.activated),
                Expires: date(r.expires),
              }}
            />
            {message && (
              <p role="status" className="text-sm">
                {message}
              </p>
            )}
            {r.retry &&
              (configured ? (
                <Button disabled={busy} onClick={() => setConfirm(true)}>
                  Retry registration
                </Button>
              ) : (
                <p className="text-sm">
                  Retry unavailable while Lawyered is unconfigured.
                </p>
              ))}
            {confirm && (
              <ConfirmAction
                title="Retry Lawyered registration?"
                description={
                  "Send only " +
                  r.number +
                  " to Lawyered again. Check that the previous request did not register the customer."
                }
                close={() => setConfirm(false)}
                action="Retry"
                confirm={retry}
              />
            )}
            <section className="space-y-2">
              <h3 className="font-bold">Purchase document</h3>
              {r.document && (
                <p className="break-all text-sm">
                  {r.document} · {date(r.uploaded)}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link to="/admin/drivers/$id/upload" params={{ id: r.id }}>
                    {r.document ? "Re-upload" : "Upload document"}
                  </Link>
                </Button>
                {r.document && (
                  <Button asChild size="sm">
                    <Link to="/admin/drivers/$id/view" params={{ id: r.id }}>
                      View / Download
                    </Link>
                  </Button>
                )}
              </div>
            </section>
            <section>
              <h3 className="font-bold">Other purchases ({history.length})</h3>
              {history.map((x) => (
                <button
                  key={x.id}
                  className="block w-full border-b py-3 text-left text-sm text-primary"
                  onClick={() => select(x.id)}
                >
                  {x.number} · {date(x.created)} · {money(x.total)}
                </button>
              ))}
            </section>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
