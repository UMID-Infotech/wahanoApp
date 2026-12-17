import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-CPZ62iGm.mjs";
import { i as rangeFor, n as includesDay } from "./period-BiGaIXGv.mjs";
import { r as PagedList, t as AdminSearch } from "./AdminControls-B_ef55Oz.mjs";
import { n as getServices } from "./serviceMaster-B5xml9mn.mjs";
import { i as money, n as date, t as cell } from "./purchases-CW8QUmoX.mjs";
import { t as Route } from "./coupon-usage-j1raalsG.mjs";
import { t as PeriodPicker } from "./PeriodPicker-C18TBCy3.mjs";
import { t as getCouponUsage } from "./driverRegistrationService-BAP7qy9w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/coupon-usage-jdmbWFpj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var typeName = (r) => r.role === "on_role_agent" ? "Agent" : r.role === "off_role_agent" ? "Wahano Franchise" : r.owner;
var columns = [
	"Date (IST)",
	"Coupon",
	"Category",
	"Partner",
	"Application",
	"Customer",
	"Mobile",
	"Service",
	"Plan",
	"Price",
	"Discount",
	"GST",
	"Paid",
	"Payment",
	"Commission"
];
function values(r, format = false) {
	const amount = (n) => format ? money(n) : n;
	return [
		date(r.createdAt),
		r.code,
		typeName(r),
		r.partner ?? "—",
		r.applicationNumber,
		r.name,
		r.phone,
		"Safar Suraksha",
		r.planName,
		amount(r.price),
		amount(r.discountAmount),
		amount(r.gst),
		amount(r.totalAmount),
		r.payment,
		amount(r.commission)
	];
}
function download(rows) {
	const a = document.createElement("a");
	a.href = URL.createObjectURL(new Blob(["﻿" + [columns, ...rows.map((r) => values(r))].map((row) => row.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
	a.download = "coupon-usage.csv";
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 1e3);
}
function History() {
	const { coupon } = Route.useSearch();
	const [services, setServices] = (0, import_react.useState)([]);
	const [data, setData] = (0, import_react.useState)(), [error, setError] = (0, import_react.useState)(""), [period, setPeriod] = (0, import_react.useState)(() => rangeFor("all")), [query, setQuery] = (0, import_react.useState)(""), [kind, setKind] = (0, import_react.useState)(""), [payment, setPayment] = (0, import_react.useState)(""), [service, setService] = (0, import_react.useState)(""), [selected, setSelected] = (0, import_react.useState)(coupon ?? "");
	(0, import_react.useEffect)(() => {
		getServices(true).then(setServices).catch((e) => setError(e.message));
		getCouponUsage().then(setData).catch((e) => setError(e.message));
	}, []);
	const rows = (data?.coupons ?? []).flatMap((c) => c.drivers).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).filter((r) => (!selected || r.couponId === selected) && (!service || r.service === service) && (!payment || r.payment === payment) && (!kind || kind === typeName(r)) && includesDay(r.createdAt, period) && [
		r.name,
		r.phone,
		r.partner,
		r.code,
		r.applicationNumber,
		r.planName
	].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
	const sum = (key) => money(rows.reduce((n, r) => n + Math.round(r[key] * 100), 0) / 100);
	const field = "min-w-0 max-w-full rounded-lg border bg-surface h-10 px-2 text-sm";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "Coupon usage"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: !rows.length,
					onClick: () => download(rows),
					children: "Export CSV"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 lg:grid-cols-4",
				children: Object.entries({
					"Confirmed uses": rows.length,
					"Customer discount": sum("discountAmount"),
					"Total paid": sum("totalAmount"),
					Commission: sum("commission")
				}).map(([label, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border bg-surface p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "break-words text-lg",
						children: n
					})]
				}, label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-4 rounded-xl border bg-surface p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-full sm:w-80",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
								value: query,
								onChange: setQuery,
								placeholder: "Coupon, partner, customer or application"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodPicker, {
							value: period,
							onChange: setPeriod
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Coupon code",
								className: field,
								value: selected,
								onChange: (e) => setSelected(e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "All coupons"
								}), data?.coupons.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c._id,
									children: c.code
								}, c._id))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Coupon category",
								className: field,
								value: kind,
								onChange: (e) => setKind(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All categories"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Admin" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Agent" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Wahano Franchise" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Payment",
								className: field,
								value: payment,
								onChange: (e) => setPayment(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All payments"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Paid" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Zero payable" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Service",
								className: field,
								value: service,
								onChange: (e) => setService(e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "All services"
								}), services.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: x.code,
									children: x.name
								}, x._id))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								onClick: () => {
									setSelected("");
									setKind("");
									setService("");
									setPayment("");
									setQuery("");
									setPeriod(rangeFor("all"));
								},
								children: "Clear filters"
							})
						]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						children: error
					}) : !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading usage…" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
						rows,
						empty: "No confirmed uses match these filters.",
						children: (list) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: c }, c)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: list.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: values(r, true).map((v, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap",
							children: v
						}, columns[i])) }, r.applicationNumber)) })] })
					}, JSON.stringify([
						period,
						selected,
						kind,
						service,
						payment,
						query
					]))
				]
			})
		]
	});
}
//#endregion
export { History as component };
