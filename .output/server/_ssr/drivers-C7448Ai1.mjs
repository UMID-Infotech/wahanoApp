import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { T as RefreshCw, dt as Download } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-CPZ62iGm.mjs";
import { a as SheetHeader, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-F1mG_lbj.mjs";
import { i as rangeFor, n as includesDay } from "./period-BiGaIXGv.mjs";
import { n as ConfirmAction, r as PagedList, t as AdminSearch } from "./AdminControls-CKzgtu2f.mjs";
import { t as PeriodPicker } from "./PeriodPicker-C18TBCy3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/drivers-C7448Ai1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
function Group({ title, items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-bold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
			className: "rounded-xl border p-3 text-sm",
			children: Object.entries(items).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between gap-4 py-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
					className: "shrink-0 text-muted-foreground",
					children: k
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
					className: "break-all text-right font-medium",
					children: v == null || v === "" ? "—" : v
				})]
			}, k))
		})]
	});
}
function PurchaseDetails({ r, rows, select, reload, configured }) {
	const [confirm, setConfirm] = (0, import_react.useState)(false), [busy, setBusy] = (0, import_react.useState)(false), [message, setMessage] = (0, import_react.useState)("");
	async function retry() {
		setConfirm(false);
		setBusy(true);
		try {
			const data = await apiRequest("/api/admin/purchases/" + r.id + "/retry", { method: "POST" });
			setMessage("Registration retry result · " + syncLabel(data.result));
		} catch (e) {
			setMessage(e instanceof Error ? e.message : "Unable to retry");
		} finally {
			setBusy(false);
			reload();
		}
	}
	const history = rows.filter((x) => r.customer && x.customer === r.customer && x.id !== r.id && x.status === "confirmed");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open: true,
		onOpenChange: (v) => {
			if (!v) select("");
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			className: "w-full space-y-5 overflow-y-auto sm:max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: r.number ?? r.orderId ?? "Payment attempt" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, { children: [
					r.plan,
					" · ",
					date(r.created),
					" IST"
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Group, {
					title: "Customer",
					items: {
						Name: r.name,
						Phone: r.phone,
						Email: r.email,
						Business: r.business,
						"Current vehicle": r.vehicle,
						Type: r.vehicleType,
						Registered: date(r.registered),
						"Account review": r.registration,
						Source: r.source,
						Partner: r.partner
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Group, {
					title: "Payment",
					items: {
						Application: r.status,
						Payment: r.payment,
						"Order ID": r.orderId,
						"Payment ID": r.paymentId,
						"Paid at": date(r.paidAt),
						...r.number ? {
							"Plan price": money(r.price),
							"Coupon code": r.coupon,
							"Coupon discount": money(r.discount),
							"Wallet discount": money(r.wallet),
							"Coins redeemed": r.coins?.redeem,
							"Taxable amount": money(r.tax != null ? r.total - r.tax : void 0),
							["GST " + (r.gst ?? "—") + "%"]: money(r.tax)
						} : {
							"Last update": date(r.updated),
							"Attempt note": r.reason
						},
						Payable: money(r.total),
						"Total paid": money(r.payment === "Paid" || r.payment === "Zero payable" ? r.total : void 0),
						...r.number ? {
							"Coins earned": r.coins?.credit,
							"Partner commission": money(r.commission)
						} : {}
					}
				}),
				r.number && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Group, {
						title: "Lawyered",
						items: {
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
							Expires: date(r.expires)
						}
					}),
					message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-sm",
						children: message
					}),
					r.retry && (configured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: busy,
						onClick: () => setConfirm(true),
						children: "Retry registration"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "Retry unavailable while Lawyered is unconfigured."
					})),
					confirm && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmAction, {
						title: "Retry Lawyered registration?",
						description: "Send only " + r.number + " to Lawyered again. Check that the previous request did not register the customer.",
						close: () => setConfirm(false),
						action: "Retry",
						confirm: retry
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-bold",
								children: "Purchase document"
							}),
							r.document && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "break-all text-sm",
								children: [
									r.document,
									" · ",
									date(r.uploaded)
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "sm",
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/admin/drivers/$id/upload",
										params: { id: r.id },
										children: r.document ? "Re-upload" : "Upload document"
									})
								}), r.document && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/admin/drivers/$id/view",
										params: { id: r.id },
										children: "View / Download"
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "font-bold",
						children: [
							"Other purchases (",
							history.length,
							")"
						]
					}), history.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						className: "block w-full border-b py-3 text-left text-sm text-primary",
						onClick: () => select(x.id),
						children: [
							x.number,
							" · ",
							date(x.created),
							" · ",
							money(x.total)
						]
					}, x.id))] })
				] })
			]
		})
	});
}
function Status({ value }) {
	const color = [
		"Paid",
		"Active",
		"Registered"
	].includes(value) ? "bg-success-50 text-success-800" : ["Failed", "Expired"].includes(value) ? "bg-danger-50 text-danger-800" : [
		"Pending",
		"Awaiting confirmation",
		"In progress"
	].includes(value) ? "bg-warning-50 text-warning-800" : "bg-muted text-muted-foreground";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "inline-block rounded-md px-2 py-1 text-xs font-medium " + color,
		children: value
	});
}
var dates = {
	created: "Purchase / attempt date",
	registered: "Customer registration",
	paidAt: "Payment date",
	synced: "Lawyered registration",
	activated: "Activation date",
	expires: "Expiry date"
};
var choices = {
	source: [
		"Direct",
		"Agent",
		"Wahano Franchise",
		"Unassigned"
	],
	payment: [
		"Paid",
		"Pending",
		"Failed",
		"Cancelled",
		"Zero payable",
		"Unverified"
	],
	sync: [
		"synced",
		"pending",
		"failed",
		"in_progress",
		"skipped",
		"Unknown"
	],
	activation: [
		"Active",
		"Pending",
		"Awaiting confirmation",
		"Expired"
	]
};
var labels = {
	source: "All sources",
	payment: "All payments",
	sync: "All registrations",
	activation: "All activations"
};
var fields = Object.keys(choices);
var initial = {
	source: "",
	payment: "",
	sync: "",
	activation: ""
};
var input = "h-10 min-w-0 rounded-lg border bg-surface px-2 text-sm";
function Purchases() {
	const [report, setReport] = (0, import_react.useState)(), [error, setError] = (0, import_react.useState)(""), [refresh, setRefresh] = (0, import_react.useState)(0), [loading, setLoading] = (0, import_react.useState)(true);
	const [selected, select] = (0, import_react.useState)(""), [attempts, setAttempts] = (0, import_react.useState)(false), [filters, setFilters] = (0, import_react.useState)(initial), [query, setQuery] = (0, import_react.useState)(""), [period, setPeriod] = (0, import_react.useState)(() => rangeFor("all")), [by, setBy] = (0, import_react.useState)("created");
	function reload() {
		setLoading(true);
		setError("");
		setRefresh((x) => x + 1);
	}
	(0, import_react.useEffect)(() => {
		let active = true;
		apiRequest("/api/admin/purchases").then((data) => {
			if (active) setReport(data);
		}).catch((e) => {
			if (active) setError(e.message);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [refresh]);
	const all = report?.rows ?? [];
	const records = [...all, ...report?.open ?? []].sort((a, b) => b.created.localeCompare(a.created));
	const current = selected ? records.find((r) => r.id === selected) : void 0;
	const matching = records.filter((r) => {
		const time = r[by];
		return (period.mode === "all" || !!time && includesDay(time, period)) && fields.every((key) => !filters[key] || filters[key] === r[key]) && [
			r.name,
			r.email,
			r.phone,
			r.plan,
			r.partner,
			r.coupon,
			r.orderId,
			r.number,
			r.paymentId,
			r.status,
			r.lawyeredUser
		].join(" ").toLowerCase().includes(query.trim().toLowerCase());
	});
	const orders = matching.filter((r) => r.number && r.status === "confirmed");
	const visible = attempts ? matching : orders;
	const count = (k, ...v) => matching.filter((r) => v.includes(String(r[k]))).length;
	const stats = {
		"Total purchases": orders.length,
		"Successful payments": count("payment", "Paid"),
		"Pending payments": count("payment", "Pending"),
		"Failed payments": count("payment", "Failed"),
		"Active subscriptions": count("activation", "Active"),
		"Pending activations": count("activation", "Pending", "Awaiting confirmation"),
		"Failed registrations": count("sync", "failed"),
		"Expired subscriptions": count("activation", "Expired")
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold tracking-tight",
					children: "Purchases"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Safar Suraksha · All dates in IST"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						disabled: loading,
						onClick: reload,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {}), "Refresh"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						disabled: !visible.length || loading,
						onClick: () => download(visible, attempts),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Export CSV"]
					})]
				})]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-danger-800",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 lg:grid-cols-4",
				children: Object.entries(stats).map(([label, n], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-xl border p-4 shadow-sm " + (i === 0 ? "bg-primary text-primary-foreground" : "bg-surface"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium opacity-80",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "mt-1 block text-2xl",
						children: report ? n.toLocaleString("en-IN") : "—"
					})]
				}, label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "min-w-0 space-y-4 rounded-xl border bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: [false, true].map((tab) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							"aria-pressed": attempts === tab,
							variant: attempts === tab ? "default" : "outline",
							onClick: () => setAttempts(tab),
							children: [
								tab ? "Payment attempts" : "Purchases",
								" (",
								tab ? matching.length : orders.length,
								")"
							]
						}, String(tab)))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-full sm:w-80",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
									value: query,
									onChange: setQuery,
									placeholder: "Customer, coupon, partner or order ID"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: input,
								value: by,
								"aria-label": "Date field",
								onChange: (e) => setBy(e.target.value),
								children: Object.entries(dates).map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: key,
									children: label
								}, key))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodPicker, {
								value: period,
								onChange: setPeriod,
								allowFuture: by === "expires" || by === "activated"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [fields.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: input,
							"aria-label": labels[k],
							value: filters[k],
							onChange: (e) => setFilters({
								...filters,
								[k]: e.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: labels[k]
							}), choices[k].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: v,
								children: syncLabel(v)
							}, v))]
						}, k)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => {
								setBy("created");
								setPeriod(rangeFor("all"));
								setQuery("");
								setFilters(initial);
							},
							children: "Clear filters"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: attempts ? "One row per recorded checkout, including completed orders. Older unsuccessful attempts may be missing." : "Only confirmed purchases are listed. Payment counts above include all matching attempts."
					}),
					loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						children: "Loading purchases…"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
						rows: visible,
						empty: attempts ? "No attempts match these filters." : "No confirmed purchases match. See Payment attempts for other orders.",
						children: (rows) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: [
							"Order / Date",
							"Customer",
							"Plan / Source",
							"Payable",
							"Payment",
							"Lawyered",
							"Activation",
							"Action"
						].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: h }, h)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
								className: "whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "text-xs font-semibold text-primary",
									onClick: () => select(r.id),
									children: r.number ?? r.orderId ?? "Checkout"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
									className: "block text-muted-foreground",
									children: date(r.created)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
								className: "min-w-32 font-medium",
								children: [r.name ?? "—", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
									className: "block text-muted-foreground",
									children: r.phone
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
								className: "min-w-36",
								children: [r.plan, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
									className: "block text-muted-foreground",
									children: [
										r.source,
										" ",
										r.coupon
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "font-semibold",
								children: money(r.total)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, { value: r.payment }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, { value: syncLabel(r.sync) }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Status, { value: r.activation }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => select(r.id),
								children: "Details"
							}) })
						] }, r.id)) })] })
					}, JSON.stringify([
						filters,
						attempts,
						period,
						query,
						by
					]))
				]
			}),
			current && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PurchaseDetails, {
				r: current,
				rows: all,
				select,
				reload,
				configured: !!report?.configured
			}, current.id)
		]
	});
}
//#endregion
export { Purchases as component };
