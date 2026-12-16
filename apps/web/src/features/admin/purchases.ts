export interface Purchase {
  id: string;
  number?: string;
  customer?: string;
  name?: string;
  phone?: string;
  email?: string;
  business?: string;
  vehicle?: string;
  vehicleType?: string;
  registered?: string;
  registration?: string;
  plan: string;
  validity?: number;
  created: string;
  updated?: string;
  status?: string;
  source: string;
  partner?: string;
  coupon?: string;
  price?: number;
  discount?: number;
  wallet?: number;
  coins?: { credit: number; redeem: number };
  tax?: number;
  gst?: number;
  total: number;
  commission?: number;
  payment: string;
  orderId?: string;
  paymentId?: string;
  paidAt?: string;
  reason?: string;
  sync: string;
  lawyeredUser?: string;
  lawyeredPlan?: number;
  synced?: string;
  attempts?: number;
  lastAttempt?: string;
  error?: string;
  activation: string;
  activated?: string;
  expires?: string;
  retry?: boolean;
  document?: string;
  uploaded?: string;
}
export type Report = {
  rows: Purchase[];
  open: Purchase[];
  configured: boolean;
};
export const date = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
export const money = (n?: number) =>
  n == null
    ? "—"
    : n.toLocaleString("en-IN", { style: "currency", currency: "INR" });
export const syncLabel = (s: string) =>
  s === "synced"
    ? "Registered"
    : s === "in_progress"
      ? "In progress"
      : s.charAt(0).toUpperCase() + s.slice(1);
export function cell(input: unknown) {
  const value = String(input ?? "");
  return (
    '"' +
    (/^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" : "") +
    value.replaceAll('"', '""') +
    '"'
  );
}
export function csv(rows: Purchase[]) {
  return (
    "\uFEFF" +
    [
      [
        "Application",
        "Order ID",
        "Payment ID",
        "Customer",
        "Phone",
        "Plan",
        "Source",
        "Partner",
        "Coupon",
        "Created IST",
        "Registered IST",
        "Payment",
        "Paid IST",
        "Amount INR",
        "Coupon INR",
        "Wallet INR",
        "GST INR",
        "Commission INR",
        "Lawyered",
        "Activation",
        "Activated IST",
        "Expires IST",
        "Attempt note",
      ],
      ...rows.map((r) => [
        r.number,
        r.orderId,
        r.paymentId,
        r.name,
        r.phone,
        r.plan,
        r.source,
        r.partner,
        r.coupon,
        date(r.created),
        date(r.registered),
        r.payment,
        date(r.paidAt),
        r.total,
        r.discount,
        r.wallet,
        r.tax,
        r.commission,
        syncLabel(r.sync),
        r.activation,
        date(r.activated),
        date(r.expires),
        r.reason,
      ]),
    ]
      .map((row) => row.map(cell).join(","))
      .join("\r\n")
  );
}
export function download(rows: Purchase[], attempts: boolean) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  a.download = attempts ? "payment-attempts.csv" : "purchases.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
