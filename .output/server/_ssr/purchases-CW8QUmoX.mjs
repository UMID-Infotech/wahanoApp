//#region node_modules/.nitro/vite/services/ssr/assets/purchases-CW8QUmoX.js
var date = (iso) => iso ? new Date(iso).toLocaleString("en-IN", {
	timeZone: "Asia/Kolkata",
	dateStyle: "medium",
	timeStyle: "short"
}) : "—";
var money = (n) => n == null ? "—" : n.toLocaleString("en-IN", {
	style: "currency",
	currency: "INR"
});
var syncLabel = (s) => s === "synced" ? "Registered" : s === "in_progress" ? "In progress" : s.charAt(0).toUpperCase() + s.slice(1);
function cell(input) {
	const value = String(input ?? "");
	return "\"" + (/^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" : "") + value.replaceAll("\"", "\"\"") + "\"";
}
function csv(rows) {
	return "﻿" + [[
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
		"Attempt note"
	], ...rows.map((r) => [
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
		r.reason
	])].map((row) => row.map(cell).join(",")).join("\r\n");
}
function download(rows, attempts) {
	const a = document.createElement("a");
	a.href = URL.createObjectURL(new Blob([csv(rows)], { type: "text/csv;charset=utf-8" }));
	a.download = attempts ? "payment-attempts.csv" : "purchases.csv";
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
}
//#endregion
export { syncLabel as a, money as i, date as n, download as r, cell as t };
