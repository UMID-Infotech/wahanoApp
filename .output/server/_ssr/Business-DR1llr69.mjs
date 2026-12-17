import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { i as rangeFor, t as dayIST } from "./period-BiGaIXGv.mjs";
import { r as useScope } from "./scope-C92Sh6H8.mjs";
import { i as money, n as date, t as cell } from "./purchases-CW8QUmoX.mjs";
import { t as PeriodPicker } from "./PeriodPicker-C18TBCy3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Business-DR1llr69.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var day = 864e5;
var iso = (n) => new Date(n).toISOString().slice(0, 10);
function priorRange({ mode, from, to }) {
	if (!from || !to) return null;
	const end = Date.parse(from) - day;
	if (mode === "previous") return {
		from: iso(end).slice(0, 8) + "01",
		to: iso(end)
	};
	if (mode === "month" || mode === "year") {
		const start = iso(end).slice(0, mode === "month" ? 8 : 5) + (mode === "month" ? "01" : "01-01");
		const candidate = mode === "month" ? start.slice(0, 8) + to.slice(8) : start.slice(0, 5) + to.slice(5);
		return {
			from: start,
			to: iso(Math.min(end, Date.parse(candidate) - (candidate.endsWith("-02-29") && iso(Date.parse(candidate)) !== candidate ? day : 0)))
		};
	}
	return {
		from: iso(end - (Date.parse(to) - Date.parse(from))),
		to: iso(end)
	};
}
var empty$1 = () => ({
	paise: 0,
	count: 0
});
var bucket = () => ({
	direct: empty$1(),
	agent: empty$1(),
	franchise: empty$1(),
	unassigned: empty$1(),
	total: empty$1()
});
function revenueData(rows, period) {
	const previous = priorRange(period);
	const dates = rows.map((row) => ({
		row,
		date: dayIST(row.createdAt)
	}));
	let from = period.from, to = period.to;
	if (!from) {
		from = to = rangeFor("today").to;
		for (const { date } of dates) {
			if (date < from) from = date;
			if (date > to) to = date;
		}
	}
	const monthly = period.mode === "year" || Date.parse(to) - Date.parse(from) > 45 * day;
	const hourly = from === to && !monthly && period.mode !== "month";
	const totals = /* @__PURE__ */ new Map();
	let paise = 0, prior = 0, count = 0, coupons = 0, applications = 0, unknown = false;
	for (const { row, date } of dates) {
		const amount = Math.round(row.totalAmount * 100);
		if (date < from || date > to) {
			if (previous && date >= previous.from && date <= previous.to && row.status === "confirmed") prior += amount;
			continue;
		}
		applications++;
		if (row.couponCode) coupons++;
		if (row.status !== "confirmed") continue;
		count++;
		paise += amount;
		const key = hourly ? String(new Date(Date.parse(row.createdAt) + 198e5).getUTCHours()) : monthly ? date.slice(0, 7) : date;
		const item = totals.get(key) ?? bucket();
		const source = row.salesSource ?? (row.couponCode ? "unassigned" : "direct");
		if (source === "unassigned") unknown = true;
		for (const part of [item.total, item[source]]) {
			part.paise += amount;
			part.count++;
		}
		totals.set(key, item);
	}
	const series = [];
	const cursor = new Date(from);
	if (monthly) cursor.setUTCDate(1);
	if (hourly) for (let h = 0; h < 24; h++) series.push({
		label: String(h).padStart(2, "0") + ":00",
		...totals.get(String(h)) ?? bucket()
	});
	else while (cursor.getTime() <= Date.parse(to)) {
		const key = iso(cursor.getTime()).slice(0, monthly ? 7 : 10);
		const label = cursor.toLocaleDateString("en-IN", {
			timeZone: "UTC",
			month: "short",
			...!monthly ? { day: "numeric" } : {},
			...from.slice(0, 4) !== to.slice(0, 4) ? { year: "2-digit" } : {}
		});
		series.push({
			label,
			...totals.get(key) ?? bucket()
		});
		if (monthly) cursor.setUTCMonth(cursor.getUTCMonth() + 1);
		else cursor.setUTCDate(cursor.getUTCDate() + 1);
	}
	return {
		previous,
		prior,
		paise,
		count,
		coupons,
		applications,
		unknown,
		series,
		interval: hourly ? "Hourly" : monthly ? "Monthly" : "Daily"
	};
}
var card = "min-w-0 rounded-2xl border bg-surface p-4 shadow-sm sm:p-5";
var field = "min-w-0 max-w-full rounded-lg border bg-surface p-2 text-sm";
var labels = {
	orders: "Orders",
	customers: "Unique buyers",
	collection: "Collected",
	custom: "Of which requests",
	revenue: "Net revenue",
	discount: "Coupons",
	wallet: "Wallet discount",
	tax: "GST",
	commission: "Commission",
	paid: "Paid commission",
	pending: "Outstanding commission",
	cost: "Procurement",
	gross: "Gross profit",
	margin: "Margin",
	missing: "Missing costs"
};
var keys = Object.keys(labels);
var cash = (n) => money(n / 100);
function format(m, k, raw = false) {
	const n = m[k];
	if (m.missing && [
		"cost",
		"gross",
		"margin"
	].includes(k)) return "Incomplete";
	if (n == null) return "—";
	if ([
		"orders",
		"customers",
		"missing"
	].includes(k)) return String(n);
	if (k === "margin") return n + "%";
	return raw ? (n / 100).toFixed(2) : cash(n);
}
function Cards({ title, stats }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: card,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-3 font-bold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
			className: "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5",
			children: Object.entries(stats).map(([label, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 rounded-xl bg-canvas p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
					className: "text-xs font-medium capitalize text-muted-foreground",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
					className: "mt-1 break-words text-lg font-bold tabular-nums",
					children: n
				})]
			}, label))
		})]
	});
}
var prefix = [
	"Order",
	"Date (IST)",
	"Service",
	"Plan / purpose",
	"Driver",
	"Partner",
	"Source",
	"Status"
];
var info = (r) => [
	r.id,
	date(r.date),
	r.service,
	r.plan ?? (r.isRequest ? "Request" : "—"),
	r.driver ?? "—",
	r.partner ?? "—",
	r.source,
	r.status
];
function Breakdown({ title, rows, details = false }) {
	const cols = keys.filter((k) => rows[0]?.[k] !== void 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: card,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-3 font-bold",
			children: title
		}), !rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No matching records." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "max-h-96 overflow-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full whitespace-nowrap text-left text-sm tabular-nums",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "sticky top-0 bg-canvas",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: [...details ? prefix : ["Group"], ...cols.map((k) => labels[k])].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "p-3",
						children: k
					}, k)) })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-t",
					children: [(details ? info(r) : [r.label || r.id]).map((n, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-3",
						children: n
					}, j)), cols.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						className: "p-3",
						children: format(r, k)
					}, k))]
				}, i)) })]
			})
		})]
	});
}
function Trend({ rows, period, totals }) {
	const [key, pick] = (0, import_react.useState)("revenue");
	const past = priorRange(period);
	const [group, groupBySource] = (0, import_react.useState)(false);
	const colors = {
		agent: "bg-brand-600",
		direct: "bg-brand-800",
		franchise: "bg-brand-400",
		unassigned: "bg-copy-400"
	};
	const dated = rows.filter((r) => (!period.from || r.date >= period.from) && (!period.to || r.date <= period.to)).sort((a, b) => a.date.localeCompare(b.date));
	const first = period.from || dated[0]?.date || "", last = period.to || dated.at(-1)?.date || "";
	const size = Date.parse(last) - Date.parse(first) > 3888e6 ? 7 : 10;
	const bins = /* @__PURE__ */ new Map();
	for (const r of dated) {
		const d = r.date.slice(0, size) + (group ? " · " + r.source : "");
		const value = r[key];
		const n = bins.get(d);
		bins.set(d, n === null || value == null ? null : (n ?? 0) + value);
	}
	const max = Math.max(1, ...Array.from(bins.values(), (n) => Math.abs(n ?? 0)));
	const previous = rows.filter((r) => past && r.date >= past.from && r.date <= past.to);
	const prior = previous.some((r) => r[key] == null) ? null : previous.reduce((n, r) => n + (r[key] ?? 0), 0);
	const current = totals[key];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: card,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-bold",
						children: [
							labels[key],
							" · ",
							size === 7 ? "Monthly" : "Daily",
							" sales"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: group,
								onChange: (e) => groupBySource(e.target.checked)
							}),
							" ",
							"Group by sales source"
						]
					}),
					totals.gross !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Chart metric",
						className: field,
						value: key,
						onChange: (e) => pick(e.target.value === "gross" ? "gross" : "revenue"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "revenue",
							children: "Net revenue"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "gross",
							children: "Gross profit"
						})]
					})
				]
			}),
			past && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "my-3 text-sm",
				children: [
					"Previous period · ",
					past.from,
					" – ",
					past.to,
					" ·",
					" ",
					prior === null ? "Incomplete" : cash(prior),
					" ",
					current != null && prior != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						" ",
						"· Change ",
						cash(current - prior),
						" ",
						prior > 0 && " (" + ((current - prior) * 100 / prior).toFixed(1) + "%)"
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 max-h-72 space-y-2 overflow-auto",
				children: [!bins.size && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No sales in this period." }), Array.from(bins, ([d, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 text-xs tabular-nums",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: d }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex-1 rounded bg-canvas",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-4 rounded " + (n != null && n < 0 ? "bg-destructive" : colors[d.split(" · ")[1] ?? ""] ?? "bg-primary"),
								style: { width: Math.abs(n ?? 0) * 100 / max + "%" }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-24 text-right",
							children: n === null ? "Incomplete" : cash(n)
						})
					]
				}, d))]
			})
		]
	});
}
var empty = {
	source: "",
	partner: "",
	driver: "",
	status: "",
	service: ""
};
function Business() {
	const scope = useScope(), { user } = useAuth();
	const [period, change] = (0, import_react.useState)(() => rangeFor("all"));
	const [filters, set] = (0, import_react.useState)(empty), [page, go] = (0, import_react.useState)(1), [error, fail] = (0, import_react.useState)("");
	const service = scope.code || filters.service;
	const params = new URLSearchParams({
		...filters,
		service,
		from: period.from,
		to: period.to,
		page: String(page)
	});
	const query = useQuery({
		queryKey: [
			"business",
			user?.id,
			user?.reviewPermissions,
			params.toString()
		],
		queryFn: () => apiRequest("/api/admin/business?" + params),
		gcTime: 0,
		retry: false
	});
	const d = query.data;
	function select(k, label, options) {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			className: field,
			"aria-label": label,
			value: filters[k],
			onChange: (e) => {
				set({
					...k === "service" ? empty : filters,
					[k]: e.target.value
				});
				go(1);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: "",
				children: label
			}), options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: o.id,
				children: o.name
			}, o.id))]
		});
	}
	async function download() {
		fail("");
		try {
			const result = await apiRequest("/api/admin/business/export?" + params);
			const cols = keys.filter((k) => result.totals?.[k] !== void 0);
			const csv = [[...prefix, ...cols.map((k) => labels[k])], ...result.transactions.map((r) => [...info(r), ...cols.map((k) => format(r, k, true))])].map((row) => row.map(cell).join(",")).join("\r\n");
			const link = document.createElement("a");
			link.href = URL.createObjectURL(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }));
			link.download = "wahano-" + (service || "all") + "-" + (period.from || "all") + ".csv";
			link.click();
			setTimeout(() => URL.revokeObjectURL(link.href), 1e3);
		} catch {
			fail("Export failed. Check your permissions and retry.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-bold",
						children: "Business overview"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodPicker, {
						value: period,
						onChange: (v) => {
							change(v);
							go(1);
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => void query.refetch(),
						children: "Refresh"
					})
				]
			}),
			user?.role === "sub_admin" && select("service", "All Services", (d?.services ?? []).map((s) => ({
				id: s.code,
				name: s.name
			}))),
			query.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading business data…" }) : query.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "alert",
				children: [
					query.error.message,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "underline",
						onClick: () => {
							change(rangeFor("all"));
							set(empty);
							go(1);
						},
						children: "Clear filters"
					})
				]
			}) : d && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				d.totals && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: card,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-bold",
								children: "Sales filters"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "my-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-5",
								children: [
									select("source", "All sales sources", [
										"direct",
										"agent",
										"franchise",
										"unassigned"
									].map((id) => ({
										id,
										name: id
									}))),
									select("partner", "All agents & franchises", d.partners),
									select("driver", "All drivers", d.drivers),
									select("status", "All payment statuses", Object.keys(d.states).map((id) => ({
										id,
										name: id
									}))),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => {
											set({
												...empty,
												service: filters.service
											});
											go(1);
										},
										children: "Clear sales filters"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "IST · Verified collections use payment date. Other attempts use creation date. Orders include zero-payable plans. Custom requests count only towards collections."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cards, {
						title: "Sales & finance",
						stats: Object.fromEntries(keys.filter((k) => d.totals?.[k] !== void 0).map((k) => [labels[k], format(d.totals, k)]))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							"Net revenue excludes GST and deducts coupons and wallet discounts once.",
							" ",
							d.totals.gross !== void 0 && "Estimated gross profit deducts procurement and commission. Gateway fees and other expenses unavailable. Missing costs make profit incomplete."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trend, {
						rows: d.trend,
						period,
						totals: d.totals
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, {
						title: "Business by service",
						rows: d.byService
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, {
						title: "Sales by source",
						rows: d.bySource
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, {
						title: "Agents & franchises",
						rows: d.byPartner.map((r) => ({
							...r,
							label: d.partners.find((p) => p.id === r.id)?.name ?? r.id
						}))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cards, {
						title: "Payment attempts",
						stats: d.states
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, {
						title: "Transactions · " + d.count,
						rows: d.transactions,
						details: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								disabled: page <= 1,
								onClick: () => go(page - 1),
								children: "Previous"
							}),
							page,
							" / ",
							Math.max(1, Math.ceil(d.count / 25)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								disabled: page * 25 >= d.count,
								onClick: () => go(page + 1),
								children: "Next"
							}),
							(user?.role === "admin" || user?.reviewPermissions?.includes("export")) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => void download(),
								children: "Export transactions CSV"
							}),
							error
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cards, {
						title: "Wallet coins · service & period only",
						stats: {
							Issued: d.coins.issued,
							Redeemed: d.coins.redeemed,
							"Outstanding now": d.coins.outstanding
						}
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cards, {
					title: "Activity · service & period only",
					stats: d.activity
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cards, {
					title: "Current snapshot · independent of dates and sales filters",
					stats: d.operations
				})
			] })
		]
	});
}
//#endregion
export { revenueData as n, Business as t };
