import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { l as require_react_dom, u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { C as ShieldCheck, Dt as ChevronRight, F as Percent, G as Mail, Mt as ChartColumn, Nt as Car, O as RefreshCw, Pt as CalendarDays, S as SlidersHorizontal, V as MessageSquareText, Z as Layers, b as Star, gt as Database, kt as ChevronDown, rt as House, s as Users, st as Handshake, w as Settings, xt as ClipboardList, y as Store } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as SheetContent, o as SheetTitle, r as SheetDescription, s as SheetTrigger, t as Sheet } from "./sheet-BV1RdD2G.mjs";
import { i as rangeFor, t as dayIST } from "./period-BiGaIXGv.mjs";
import { r as useScope } from "./scope-B9NbQQzB.mjs";
import { i as money, n as date$1, t as cell } from "./purchases-CW8QUmoX.mjs";
import { t as PeriodPicker } from "./PeriodPicker-C18TBCy3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Business-CPStpW2F.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
var field$1 = "rounded-lg border bg-surface px-3 py-2 text-sm min-w-0";
var cash$1 = (n) => money(n / 100);
var date = (s) => new Date(s).toLocaleString("en-IN", {
	timeZone: "Asia/Kolkata",
	dateStyle: "medium",
	timeStyle: "short"
});
function amount(value) {
	if (!/^\d{1,9}(\.\d{1,2})?$/.test(value)) return -1;
	const n = Math.round(Number(value) * 100);
	return n <= 1e10 ? n : -1;
}
function CostCorrections(props) {
	const [open, toggle] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)("");
	const [history, showHistory] = (0, import_react.useState)(false);
	const [saving, save] = (0, import_react.useState)(false);
	const { missing, orders, cost, finance } = props;
	if (!missing && !finance && !notice) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		open,
		onOpenChange: (v) => {
			if (!saving) toggle(v);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3 text-sm",
			children: [
				missing > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						"Cost recorded for ",
						orders - missing,
						" of ",
						orders,
						" orders"
					] }), orders > missing ? " · Known subtotal " + cash$1(cost) : " · Profit pending"]
				}),
				notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: notice
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [missing > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => showHistory(false),
							children: "Update missing cost"
						})
					}), finance && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => showHistory(true),
							children: "Cost history"
						})
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			className: "w-full overflow-y-auto sm:max-w-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: history ? "Cost history" : "Update missing cost" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Current dashboard filters · Dates in IST · Amounts in INR" }),
				open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Editor, {
					...props,
					history,
					saving,
					save,
					done: (count) => {
						setNotice("Cost saved for " + count + " order(s).");
						toggle(false);
					}
				})
			]
		})]
	});
}
function Editor({ params, history, saving, save, done, net, commission, cost, missing }) {
	const client = useQueryClient();
	const path = "/api/admin/business/costs?" + params;
	const query = useQuery({
		queryKey: ["costs", params],
		queryFn: () => apiRequest(path),
		retry: false,
		gcTime: 0,
		refetchOnWindowFocus: false
	});
	const [values, set] = (0, import_react.useState)({});
	const [bulk, fill] = (0, import_react.useState)({});
	const [reason, explain] = (0, import_react.useState)("");
	const [zero, confirm] = (0, import_react.useState)(false);
	const [preview, review] = (0, import_react.useState)(false);
	const [error, fail] = (0, import_react.useState)("");
	if (query.isError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		children: "Unable to load costs. Reopen to retry."
	});
	if (!query.data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading…" });
	if (history) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 space-y-3",
		children: [query.data.history.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No corrections for these filters." }), query.data.history.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border p-4 text-sm break-words",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
					h.service,
					" · ",
					h.plan,
					" · ",
					cash$1(h.paise)
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [h.reference, " · Previously missing"] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: h.reason }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-muted-foreground",
					children: [
						date(h.at),
						" · ",
						h.admin
					]
				})
			]
		}, h.key))]
	});
	const rows = query.data.missing;
	const groups = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const id = JSON.stringify([
			row.code,
			row.planKey || row.key,
			row.plan
		]);
		groups.set(id, [...groups.get(id) ?? [], row]);
	}
	const items = rows.filter((r) => values[r.key]).map((r) => ({
		...r,
		paise: amount(values[r.key])
	}));
	const total = items.reduce((sum, i) => sum + i.paise, 0);
	const gross = net - cost - total - commission;
	const hasZero = items.some((i) => i.paise === 0);
	const valid = items.length > 0 && items.length <= 100 && items.every((i) => i.paise >= 0) && reason.trim().length >= 3 && (!hasZero || zero);
	async function submit() {
		if (!valid || saving) return;
		save(true);
		fail("");
		try {
			const result = await apiRequest(path, {
				method: "POST",
				body: {
					items: items.map(({ key, reference, planKey, paise }) => ({
						key,
						reference,
						planKey,
						paise
					})),
					reason,
					confirmZero: zero
				}
			});
			await Promise.all(["business", "payments"].map((key) => client.invalidateQueries({ queryKey: [key] })));
			done(result.count);
		} catch (e) {
			fail(e instanceof Error ? e.message : "Could not save corrections.");
		} finally {
			save(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5 space-y-4 text-sm",
		children: [
			preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "font-bold",
					children: [
						"Review ",
						items.length,
						" corrections"
					]
				}),
				items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "break-words border-b py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
						r.reference,
						" · ",
						cash$1(r.paise)
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						r.service,
						" · ",
						r.plan,
						" · ",
						date(r.orderedAt)
					] })]
				}, r.key)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Source · ", reason] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 rounded-xl bg-muted p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Added cost · ", cash$1(total)] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Recorded subtotal · ", cash$1(cost + total)] }),
						missing === items.length && rows.length === missing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: ["Estimated gross profit · ", cash$1(gross)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Margin ·",
							" ",
							net > 0 ? (gross * 100 / net).toFixed(2) + "%" : "—"
						] })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Profit stays pending until all costs are recorded." })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This records a permanent correction. The original transaction stays unchanged." })
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Use the supplier cost at the time of sale. Leave unknown costs blank. Save up to 100 orders at a time." }),
				[...groups].map(([id, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "font-semibold",
							children: [
								list[0].service,
								" · ",
								list[0].plan,
								" (",
								list.length,
								")"
							]
						}),
						list.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "my-3 flex flex-wrap gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field$1,
								"aria-label": "Cost per order",
								placeholder: "₹ per order",
								inputMode: "decimal",
								value: bulk[id] ?? "",
								onChange: (e) => fill({
									...bulk,
									[id]: e.target.value
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								disabled: amount(bulk[id] ?? "") < 0,
								onClick: () => {
									set({
										...values,
										...Object.fromEntries(list.filter((r) => !values[r.key]).slice(0, 100).map((r) => [r.key, bulk[id]]))
									});
									confirm(false);
								},
								children: "Fill blank costs"
							})]
						}),
						list.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 break-all",
								children: [r.reference, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", {
									className: "block text-muted-foreground",
									children: [
										date(r.orderedAt),
										" · Price ",
										cash$1(r.price)
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "rounded-lg border bg-surface px-3 py-2 text-sm min-w-0 w-32",
								"aria-label": "Cost for " + r.reference,
								placeholder: "Cost ₹",
								inputMode: "decimal",
								value: values[r.key] ?? "",
								onChange: (e) => {
									set({
										...values,
										[r.key]: e.target.value
									});
									confirm(false);
								}
							})]
						}, r.key))
					]
				}, id)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block",
					children: ["Reason or invoice reference", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "rounded-lg border bg-surface px-3 py-2 text-sm min-w-0 mt-1 w-full",
						maxLength: 300,
						value: reason,
						onChange: (e) => explain(e.target.value),
						placeholder: "Supplier invoice number"
					})]
				}),
				hasZero && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: zero,
						onChange: (e) => confirm(e.target.checked)
					}), "I verified every ₹0 cost against the original records."]
				}),
				items.some((i) => i.paise < 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					children: "Use a non-negative amount up to ₹10 crore with at most two decimal places."
				}),
				items.length > 100 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					children: "Narrow the date range or select fewer orders."
				})
			] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					disabled: saving,
					onClick: () => review(false),
					children: "Back"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					disabled: saving || !valid,
					onClick: submit,
					children: saving ? "Saving…" : "Save & recalculate"
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					disabled: !valid,
					onClick: () => review(true),
					children: [
						"Preview (",
						items.length,
						")"
					]
				})
			})
		]
	});
}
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
function series(rows, period, metric) {
	const past = priorRange(period);
	const active = rows.filter((r) => (!period.from || r.date >= period.from) && (!period.to || r.date <= period.to)).sort((a, b) => a.date.localeCompare(b.date));
	const previous = rows.filter((r) => past && r.date >= past.from && r.date <= past.to);
	const prior = !past || previous.some((r) => r[metric] == null) ? null : previous.reduce((a, r) => a + (r[metric] ?? 0), 0);
	const from = period.from || active[0]?.date || "", to = period.to || active.at(-1)?.date || "";
	const monthly = period.mode === "year" || Date.parse(to) - Date.parse(from) > 3888e6;
	const size = monthly ? 7 : 10;
	const groups = /* @__PURE__ */ new Map();
	const cursor = new Date(from);
	if (monthly) cursor.setUTCDate(1);
	while (active.length && +cursor <= Date.parse(to) && groups.size < 120) {
		groups.set(cursor.toISOString().slice(0, size), /* @__PURE__ */ new Map());
		if (monthly) cursor.setUTCMonth(cursor.getUTCMonth() + 1);
		else cursor.setUTCDate(cursor.getUTCDate() + 1);
	}
	for (const r of active) {
		const key = r.date.slice(0, size);
		const bucket = groups.get(key) ?? /* @__PURE__ */ new Map();
		for (const source of ["total", r.source]) {
			const n = bucket.get(source);
			bucket.set(source, n === null || r[metric] == null ? null : (n ?? 0) + r[metric]);
		}
		groups.set(key, bucket);
	}
	return {
		prior,
		points: Array.from(groups, ([date, values]) => ({
			date,
			values,
			label: new Date(date).toLocaleDateString("en-IN", {
				timeZone: "UTC",
				month: "short",
				...!monthly ? { day: "numeric" } : {},
				...from.slice(0, 4) !== to.slice(0, 4) ? { year: "2-digit" } : {}
			})
		})),
		monthly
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
	].includes(k)) return raw ? "" : k === "cost" ? "Cost pending" : "Calculation pending";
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
	date$1(r.date),
	r.service,
	r.plan ?? (r.isRequest ? "Request" : "—"),
	r.driver ?? "—",
	r.partner ?? "—",
	r.source,
	r.status
];
var sources = [
	[
		"direct",
		"Direct",
		"bg-brand-900"
	],
	[
		"agent",
		"Agent",
		"bg-brand-600"
	],
	[
		"franchise",
		"Franchise",
		"bg-brand-300"
	],
	[
		"unassigned",
		"Unassigned",
		"bg-copy-400"
	]
];
function Trend({ rows, period, profit }) {
	const [gross, set] = (0, import_react.useState)(false);
	const key = gross && profit ? "gross" : "revenue";
	const { points, monthly } = series(rows, period, key);
	const visible = sources.filter(([id]) => id !== "unassigned" || points.some((p) => p.values.has(id)));
	const nums = points.flatMap((p) => visible.map(([id]) => p.values.get(id) ?? 0));
	const high = Math.max(1, ...nums), low = Math.min(0, ...nums);
	const pos = (n) => 100 * (n - low) / (high - low);
	const [hover, show] = (0, import_react.useState)("");
	const selected = points.find((p) => p.date === hover);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: card,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "flex items-center gap-2 font-bold",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { size: 18 }),
						gross ? "Gross profit" : "Revenue",
						" by source"
					]
				}), profit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					className: "rounded-md border bg-surface p-1 text-xs",
					"aria-label": "Chart metric",
					value: key,
					onChange: (e) => set(e.target.value === "gross"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "revenue",
						children: "Net revenue"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "gross",
						children: "Gross profit"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap gap-3 text-xs text-copy-600",
				children: [
					monthly ? "Monthly" : "Daily",
					" · IST",
					" ",
					visible.map(([id, label, color]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: "mr-1 inline-block size-2 rounded-sm " + color }), label] }, id))
				]
			}),
			!points.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-14 text-center text-sm text-copy-500",
				children: "No sales for these filters."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mt-6 mb-7 h-48 text-[10px] text-copy-500",
				children: [
					[
						0,
						.25,
						.5,
						.75,
						1
					].map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "absolute right-0 left-0 flex translate-y-1/2 items-center",
						style: { bottom: step * 100 + "%" },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "w-14",
							children: ["₹", ((low + (high - low) * step) / 100).toLocaleString("en-IN", {
								notation: "compact",
								maximumFractionDigits: 1
							}).replace("T", "K")]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 border-t" })]
					}, step)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-y-0 right-0 left-14 flex gap-px sm:gap-1",
						onMouseLeave: () => show(""),
						children: points.map(({ date, values, label }, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "relative flex min-w-0 flex-1 justify-center gap-px hover:bg-brand-100/50",
							onMouseEnter: () => show(date),
							onFocus: () => show(date),
							onBlur: () => show(""),
							onClick: () => show(date),
							"aria-label": [date, ...visible.map(([id, name]) => name + " " + value(values, id))].join(", "),
							children: [visible.map(([id, , color]) => {
								const n = values.get(id) ?? 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "relative h-full min-w-0 max-w-4 flex-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
										className: "absolute inset-x-0 rounded-t-sm " + color,
										style: {
											bottom: pos(Math.min(n, 0)) + "%",
											height: Math.abs(pos(n) - pos(0)) + "%"
										}
									})
								}, id);
							}), i % Math.ceil(points.length / 6) === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute top-full mt-2 whitespace-nowrap",
								children: label
							})]
						}, date))
					}),
					selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pointer-events-none absolute top-0 right-0 z-10 rounded-lg bg-ink p-3 text-xs text-primary-foreground shadow-lg",
						children: [selected.date, visible.map(([id, name]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							name,
							" · ",
							value(selected.values, id)
						] }, id))]
					})
				]
			}), points.some((p) => p.values.get("total") === null) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-warning-800",
				children: "Missing costs · incomplete bars omitted."
			})] })
		]
	});
}
function value(values, id) {
	return values.get(id) === null ? "Calculation pending" : cash(values.get(id) ?? 0);
}
function Highlights({ data, period }) {
	const m = data.totals;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
		children: [
			"revenue",
			"commission",
			"gross"
		].map((k) => {
			if (m[k] === void 0) return null;
			const main = k === "revenue", Icon = main ? Database : k === "commission" ? Percent : Layers;
			const { prior, points } = series(data.trend, period, k);
			const nums = points.map((p) => p.values.get("total") ?? 0);
			const min = Math.min(...nums), max = Math.max(...nums);
			const current = m[k], delta = current != null && prior != null && prior > 0 ? (current - prior) * 100 / prior : null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative min-w-0 overflow-hidden rounded-2xl border p-5 shadow-sm " + (main ? "bg-linear-to-tr from-brand-900 via-brand-700 to-info-600 text-primary-foreground sm:col-span-2" : "bg-surface") + (m.gross === void 0 ? " xl:col-span-2" : ""),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "flex items-center gap-2 text-sm font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { size: 18 }), labels[k]]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "my-2 font-bold tracking-tight " + (main ? "text-3xl sm:text-4xl" : "text-2xl"),
						children: format(m, k)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-xs",
						children: [k === "gross" && current != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rounded bg-success-50 px-2 py-1 text-success-700",
							children: [format(m, "margin"), " margin"]
						}), delta != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded px-1.5 py-1 font-bold " + (main ? "bg-surface/20" : delta < 0 ? "bg-danger-50 text-danger-700" : "bg-success-50 text-success-700"),
								children: [
									delta > 0 ? "+" : "",
									delta.toFixed(1),
									"%"
								]
							}),
							" ",
							"vs previous period"
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: k === "gross" && m.missing ? m.missing + " orders missing cost" : period.mode === "all" ? "All time" : "Selected period" })]
					}),
					main && nums.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						"aria-hidden": "true",
						viewBox: "0 0 160 64",
						className: "absolute right-5 bottom-6 hidden w-[26%] md:block",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "2.5",
							strokeLinejoin: "round",
							points: nums.map((v, i) => [i * 160 / (nums.length - 1), 59 - (v - min) * 54 / (max - min || 1)].join(",")).join(" ")
						})
					})
				]
			}, k);
		})
	});
}
function People({ d }) {
	const items = [
		[
			"Drivers",
			d.operations["Drivers"],
			Car,
			"bg-brand-100 text-primary"
		],
		[
			"Agents",
			d.operations["Agents"] ?? d.byPartner.filter((p) => p.orders).length,
			Users,
			"bg-success-50 text-success-700"
		],
		[
			"Franchises",
			d.operations["Franchises"],
			Store,
			"bg-review-50 text-review-600"
		],
		[
			"Orders",
			d.totals?.orders,
			ClipboardList,
			"bg-warning-50 text-warning-800"
		]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-2 gap-3 xl:grid-cols-4",
		children: items.map(([name, n, Icon, color]) => {
			const scoped = d.operations["Agents"] === void 0;
			const label = scoped && name === "Agents" ? "Selling partners" : scoped && name === "Franchises" ? "Unique buyers" : name;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-wrap items-center gap-3 rounded-xl border bg-surface p-3 shadow-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-xl p-2.5 " + color,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { size: 21 })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium text-copy-600",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					className: "text-2xl",
					children: label === "Unique buyers" ? d.totals?.customers : label === "Selling partners" ? d.operations["Selling partners"] : n
				})] })]
			}, name);
		})
	});
}
function Ranking({ d, open }) {
	const total = d.totals?.revenue ?? 0;
	const top = d.byPartner.filter((r) => r.orders).slice(0, 5);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: card,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "flex items-center gap-2 font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { size: 18 }), "Top 5 partners"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "text-xs font-semibold text-primary",
					onClick: open,
					children: "View all"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "my-2 text-xs text-copy-500",
				children: "Partner sales · share of net revenue"
			}),
			!top.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-10 text-center text-sm",
				children: "No partner sales."
			}),
			top.map((r, i) => {
				const name = d.partners.find((p) => p.id === r.id)?.name ?? r.id;
				const share = total ? (r.revenue ?? 0) * 100 / total : 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 border-t py-2.5 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-copy-500",
							children: i + 1
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid size-7 shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-primary",
							children: name.split(" ").slice(0, 2).map((s) => s[0]).join("")
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "flex-1 truncate",
							title: name,
							children: name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: format(r, "revenue") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden h-1.5 w-[15%] rounded bg-brand-100 sm:block",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {
								className: "block h-full rounded bg-primary",
								style: { width: Math.min(100, share) + "%" }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "w-11 text-right",
							children: [share.toFixed(1), "%"]
						})
					]
				}, r.id);
			})
		]
	});
}
function Breakdown({ title, rows, details = false, recent = false, open }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: card,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-3 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-bold",
					children: title
				}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: open,
					className: "text-xs font-semibold text-primary",
					children: "View all"
				})]
			}),
			!rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-copy-500",
				children: "No matching records."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-h-[36rem] overflow-y-auto",
				children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
					className: "border-t text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
						className: "flex cursor-pointer items-center gap-2 py-2.5 hover:bg-canvas",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 flex-1 truncate font-semibold",
								children: [
									details ? r.driver || r.id : r.label || r.id,
									details && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
										className: "block truncate text-copy-500",
										children: date$1(r.date)
									}),
									details && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
										className: "block truncate text-copy-600 sm:hidden",
										children: r.service
									})
								]
							}),
							details ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden min-w-0 flex-1 truncate sm:block",
								children: r.service
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [r.orders, " orders"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: details ? format(r, "collection") : format(r, "revenue") }),
							details && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full px-2 py-1 capitalize " + (["successful", "free"].includes(r.status ?? "") ? "bg-success-50 text-success-700" : r.status === "pending" ? "bg-warning-50 text-warning-800" : "bg-danger-50 text-danger-700"),
								children: r.status
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { size: 14 })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "grid grid-cols-2 gap-3 rounded-lg bg-canvas p-3 " + (recent ? "" : "lg:grid-cols-4"),
						children: [details && info(r).map((n, j) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-copy-500",
							children: prefix[j]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "break-all",
							children: n
						})] }, j)), keys.filter((k) => r[k] !== void 0).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-copy-500",
							children: labels[k]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: format(r, k) })] }, k))]
					})]
				}, i))
			})
		]
	});
}
var tabs = {
	Overview: House,
	Sales: ChartColumn,
	Finance: Database,
	Partners: Handshake,
	Reviews: Star,
	Operations: Settings
};
var reviewNames = [
	"Active subscriptions",
	"Expired subscriptions",
	"Review renewals · 30 days",
	"Trial drivers",
	"Trials exhausted",
	"Rides",
	"Completed rides",
	"Reviews",
	"Pending reviews",
	"Flagged reviews",
	"Verified rating"
];
function subset(stats, review) {
	return Object.fromEntries(Object.entries(stats).filter(([k]) => reviewNames.includes(k) === review));
}
function Tasks({ d, open }) {
	const ops = d.operations;
	const tasks = [
		[
			"Pending verifications",
			ops["Pending profiles"],
			ShieldCheck
		],
		[
			"New enquiries",
			d.activity["New enquiries"],
			Mail
		],
		[
			"Open complaints",
			d.activity["Open"],
			MessageSquareText
		],
		[
			"Upcoming renewals (30 days)",
			Object.entries(ops).filter(([k]) => k.includes("renewals")).reduce((a, [, v]) => a + Number(v), 0),
			CalendarDays
		]
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: card,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "mb-3 flex items-center gap-2 font-bold",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { size: 18 }), "Operations"]
		}), tasks.map(([label, n, Icon]) => n !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			onClick: open,
			className: "mb-2 flex w-full items-center gap-2 rounded-lg border p-3 text-left text-sm hover:bg-brand-50",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
					size: 16,
					className: "text-primary"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex-1",
					children: label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: n }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { size: 15 })
			]
		}, label))]
	});
}
var empty = {
	source: "",
	partner: "",
	driver: "",
	status: "",
	service: ""
};
function Business({ extra } = {}) {
	const [tab, switchTab] = (0, import_react.useState)("Overview"), [expanded, expand] = (0, import_react.useState)(false);
	function visit(next) {
		switchTab(next);
		go(1);
		window.scrollTo({ top: 0 });
	}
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
	const sales = tab === "Overview" || tab === "Sales" || tab === "Finance" || tab === "Partners";
	const count = Object.entries(filters).filter(([k, v]) => k !== "service" && v).length;
	const visible = Object.keys(tabs).filter((k) => k === "Operations" || k === "Overview" || (k === "Reviews" ? service === "" || service === "REVIEW_RATING" : user?.role === "admin" || user?.reviewPermissions?.includes("finance")));
	function select(k, label, options) {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			className: field,
			"aria-label": label,
			value: filters[k],
			onChange: (e) => {
				if (k === "service") switchTab("Overview");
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
	const navigation = (header) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": "Business reports",
		className: header ? "mx-2 flex gap-1" : "flex flex-wrap gap-1 rounded-xl border bg-surface p-1.5 shadow-sm",
		children: visible.map((k) => {
			const Icon = tabs[k];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				"aria-pressed": tab === k,
				className: "flex flex-auto items-center justify-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold " + (tab === k ? "bg-brand-100 text-primary" : "hover:bg-canvas"),
				onClick: () => visit(k),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
					className: header ? "hidden 2xl:block" : "",
					size: 17
				}), k]
			}, k);
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-4",
		children: [
			scope.reportHeader && (0, import_react_dom.createPortal)(navigation(true), scope.reportHeader),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: scope.reportHeader ? "xl:hidden" : "",
				children: navigation(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mr-auto",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-bold tracking-tight sm:text-3xl",
							children: tab === "Overview" ? "Business overview" : tab
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-copy-500",
							children: [
								scope.shared ? scope.name : d?.services.find((s) => s.code === service)?.name || "All Services",
								" ",
								"·",
								" ",
								sales ? "Performance and business insights" : "Activity and current status"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodPicker, {
						value: period,
						onChange: (v) => {
							change(v);
							go(1);
						}
					}),
					d?.totals && sales && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						"aria-expanded": expanded,
						onClick: () => expand(!expanded),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {}),
							"Filters ",
							count || ""
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						"aria-label": "Refresh",
						variant: "outline",
						onClick: () => void query.refetch(),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: query.isFetching ? "animate-spin" : "" })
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
					expanded && sales && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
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
					user?.role === "admin" && d.totals && (tab === "Overview" || tab === "Finance") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CostCorrections, {
						params: params.toString(),
						finance: tab === "Finance",
						orders: d.totals.orders ?? 0,
						missing: d.totals.missing ?? 0,
						cost: d.totals.cost ?? 0,
						net: d.totals.revenue ?? 0,
						commission: d.totals.commission ?? 0
					}, params.toString()),
					tab === "Overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlights, {
							data: d,
							period
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(People, { d }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 xl:grid-cols-[1.4fr_1fr]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trend, {
								rows: d.trend,
								period,
								profit: d.totals.gross !== void 0
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ranking, {
								d,
								open: () => visit("Partners")
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 xl:grid-cols-[1.4fr_1fr]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, {
								title: "Recent transactions",
								rows: d.transactions.slice(0, 5),
								details: true,
								recent: true,
								open: () => visit("Sales")
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tasks, {
								d,
								open: () => visit("Operations")
							})]
						})
					] }),
					tab === "Finance" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cards, {
							title: "Wallet coins · service & period only",
							stats: {
								Issued: d.coins.issued,
								Redeemed: d.coins.redeemed,
								"Outstanding now": d.coins.outstanding
							}
						})
					] }),
					tab === "Partners" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, {
						title: "Agents & franchises · net revenue",
						rows: d.byPartner.map((r) => ({
							...r,
							label: d.partners.find((p) => p.id === r.id)?.name ?? r.id
						}))
					}),
					tab === "Sales" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 lg:grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, {
								title: "Net revenue by service",
								rows: d.byService
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Breakdown, {
								title: "Net revenue by source",
								rows: d.bySource
							})]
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
						})
					] })
				] }),
				tab === "Overview" && !d.totals && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tasks, {
					d,
					open: () => visit("Operations")
				}),
				(tab === "Operations" || tab === "Reviews") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cards, {
						title: "Activity · selected period",
						stats: subset(d.activity, tab === "Reviews")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cards, {
						title: "Current snapshot · independent of date filters",
						stats: subset(d.operations, tab === "Reviews")
					}),
					tab === "Operations" && extra
				] })
			] })
		]
	});
}
//#endregion
export { revenueData as n, Business as t };
