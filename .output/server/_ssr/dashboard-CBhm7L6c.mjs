import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { At as ChartNoAxesColumn, C as ShieldCheck, D as RefreshCw, Ht as ArrowUpRight, Mt as Car, Pt as CalendarClock, Ut as ArrowRight, bt as ClipboardList, g as Ticket, ht as Database, p as UserCog, s as Users, y as Store, z as MessageSquareText } from "../_libs/lucide-react.mjs";
import { r as cn, t as Button } from "./button-CCy6fQ-1.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { r as ROLE_LABELS } from "./auth-BUnA4EVc.mjs";
import { n as useSalesPeriod } from "./salesPeriod-BDO9Wqnw.mjs";
import { i as rangeFor, n as includesDay, t as dayIST } from "./period-BiGaIXGv.mjs";
import { t as getAgentRequests } from "./agentRequestService-DDbGvON_.mjs";
import { t as PeriodPicker } from "./PeriodPicker-C18TBCy3.mjs";
import { n as getDriverRegistrations } from "./driverRegistrationService-BAP7qy9w.mjs";
import { a as getAdminEnquiries } from "./enquiryService-CO2_oq1_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-CBhm7L6c.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getAdminDashboard = async () => {
	const data = await apiRequest("/api/admin/dashboard");
	return {
		stats: data.stats,
		recentUsers: data.recentUsers
	};
};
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
var empty = () => ({
	paise: 0,
	count: 0
});
var bucket = () => ({
	direct: empty(),
	agent: empty(),
	franchise: empty(),
	unassigned: empty(),
	total: empty()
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
var colors = {
	direct: "bg-brand-800",
	agent: "bg-brand-600",
	franchise: "bg-brand-400",
	unassigned: "bg-copy-400"
};
var money$1 = (p) => "₹" + (p / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });
var date = (s) => new Date(s).toLocaleDateString("en-IN", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "UTC"
});
function Spark({ series }) {
	const peak = Math.max(1, ...series.map((b) => b.total.paise));
	const points = series.map((b, i) => [series.length === 1 ? 298 : 2 + 296 * i / (series.length - 1), 72 - 64 * b.total.paise / peak]);
	const [x, y] = points.at(-1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "h-20 w-full",
		viewBox: "0 0 304 80",
		preserveAspectRatio: "none",
		"aria-label": "Confirmed revenue trend",
		role: "img",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polygon", {
				points: `2,80 ${points.join(" ")} 298,80`,
				className: "fill-paper/10"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("polyline", {
				points: points.join(" "),
				fill: "none",
				className: "stroke-paper",
				strokeWidth: "2.5",
				strokeLinejoin: "round",
				vectorEffect: "non-scaling-stroke"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: x,
				cy: y,
				r: "4",
				className: "fill-brand-600 stroke-paper",
				strokeWidth: "2"
			})
		]
	});
}
function Bars({ data }) {
	const [active, setActive] = (0, import_react.useState)(null);
	const { series, interval } = data;
	const scroller = (0, import_react.useRef)(null);
	const lastSale = series.reduce((i, b, j) => b.total.count ? j : i, -1);
	(0, import_react.useEffect)(() => {
		const el = scroller.current;
		if (el && lastSale >= 0) el.scrollLeft = Math.max(0, (lastSale + .5) * el.scrollWidth / series.length - el.clientWidth / 2);
	}, [lastSale, series.length]);
	const keys = Object.keys(colors).filter((k) => k !== "unassigned" || data.unknown);
	const max = series.reduce((peak, b) => Math.max(peak, ...keys.map((k) => b[k].paise)), 0) || 500;
	const unit = 10 ** Math.floor(Math.log10(max / 5));
	const step = Math.max(1, Math.ceil(max / 5 / unit) * unit);
	const top = step * 5;
	const selected = active === null ? void 0 : series[active];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 rounded-2xl border border-copy-200 bg-surface p-4 shadow-sm sm:p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "flex items-center gap-2 text-lg font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartNoAxesColumn, { className: "size-5" }), "Revenue by source"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-copy-500",
					children: [interval, " confirmed revenue · IST"]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-4 text-xs",
					children: keys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1.5 capitalize",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-3 rounded-sm " + colors[k] }), k]
					}, k))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mt-6 flex gap-2 text-[11px] text-copy-600",
				onMouseLeave: () => setActive(null),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-52 shrink-0 flex-col justify-between text-right leading-none tabular-nums",
						children: [
							5,
							4,
							3,
							2,
							1,
							0
						].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-0 items-center justify-end",
							children: money$1(n * step)
						}, n))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						ref: scroller,
						className: "min-w-0 flex-1 overflow-x-auto pb-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex",
							style: { minWidth: series.length * (series.some((b) => b.label.length > 7) ? 74 : keys.length === 4 ? 54 : 40) },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "pointer-events-none absolute inset-x-0 top-0 flex h-52 flex-col justify-between",
								children: [
									5,
									4,
									3,
									2,
									1,
									0
								].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "border-t border-copy-200" }, n))
							}), series.map((b, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "relative flex min-w-0 flex-1 flex-col items-center hover:bg-brand-100/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
								onMouseEnter: () => setActive(i),
								onFocus: () => setActive(i),
								onBlur: () => setActive(null),
								onClick: () => setActive(i),
								onKeyDown: (e) => {
									if (e.key === "Escape") setActive(null);
								},
								"aria-label": b.label + " · " + keys.map((k) => k + " " + money$1(b[k].paise) + " (" + b[k].count + ")").join(", "),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex h-52 w-4/5 max-w-16 items-end justify-center gap-px",
									children: keys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "flex-1 rounded-t-[2px] " + colors[k],
										style: { height: b[k].paise ? `max(1px, ${100 * b[k].paise / top}%)` : 0 }
									}, k))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-2 whitespace-nowrap",
									children: b.label
								})]
							}, i))]
						})
					}),
					selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pointer-events-none absolute -top-3 right-1 z-10 w-52 rounded-xl border bg-surface p-3 text-xs text-ink shadow-lg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							selected.label,
							" · ",
							money$1(selected.total.paise)
						] }), keys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex justify-between capitalize",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								k,
								" (",
								selected[k].count,
								")"
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: money$1(selected[k].paise) })]
						}, k))]
					})
				]
			}),
			!data.count && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-copy-500",
				children: "No confirmed sales in this period."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "mt-3 text-xs",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer font-medium text-primary",
					children: "View sales figures"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2 max-h-48 overflow-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-right tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "text-left",
								children: "IST"
							}),
							keys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "capitalize",
								children: k
							}, k)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Total" })
						] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: series.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 text-left whitespace-nowrap",
									children: b.label
								}),
								keys.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-1",
									children: money$1(b[k].paise)
								}, k)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: money$1(b.total.paise) })
							]
						}, b.label)) })]
					})
				})]
			})
		]
	});
}
function RevenueChart({ rows, period }) {
	if (!rows) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		children: "Sales unavailable."
	});
	const data = revenueData(rows, period);
	const { paise, prior, previous, count, coupons, applications } = data;
	const delta = prior ? (paise - prior) / prior * 100 : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-5 text-paper shadow-sm sm:p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid items-center gap-4 sm:grid-cols-[1.3fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "flex items-center gap-2 text-sm font-medium",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Database, { className: "size-5" }), "Confirmed revenue"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "my-2 text-3xl font-bold tracking-tight sm:text-4xl",
					children: money$1(paise)
				}),
				previous && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 text-xs",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "rounded-md bg-paper/15 px-2 py-1",
							children: delta === null ? "No prior revenue" : (delta > 0 ? "+" : "") + delta.toFixed(1) + "%"
						}),
						"vs ",
						date(previous.from),
						previous.from !== previous.to && " – " + date(previous.to)
					]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Spark, { series: data.series }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex justify-end gap-2 text-xs text-brand-100",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [count, " confirmed"] }),
					"·",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						applications,
						" ",
						applications === 1 ? "application" : "applications"
					] })
				]
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			className: "mt-4 flex items-center gap-2 border-t border-paper/20 pt-3 text-sm hover:underline",
			to: "/admin/coupon-usage",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "size-4" }),
				coupons,
				" ",
				coupons === 1 ? "application" : "applications",
				" with coupons",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-auto size-4" })
			]
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bars, { data }, period.from + period.to + period.mode)] });
}
var money = (amount) => "₹" + amount.toLocaleString("en-IN", { maximumFractionDigits: 2 });
var dateLabel = (iso) => new Date(iso).toLocaleDateString("en-IN", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "Asia/Kolkata"
});
var roles = {
	on_role_agent: "Agent",
	off_role_agent: ROLE_LABELS.off_role_agent,
	admin: "Admin",
	sub_admin: "Sub-Admin",
	driver: "Driver"
};
var panel = "min-w-0 rounded-2xl border border-copy-200 bg-surface p-5 shadow-sm";
async function load() {
	const [summary, orders, enquiries, requests] = await Promise.allSettled([
		getAdminDashboard(),
		getDriverRegistrations(),
		getAdminEnquiries(),
		getAgentRequests()
	]);
	return {
		summary: summary.status === "fulfilled" ? summary.value : null,
		orders: orders.status === "fulfilled" ? orders.value.registrations : null,
		enquiries: enquiries.status === "fulfilled" ? enquiries.value.filter((e) => e.status === "new").length : null,
		requests: requests.status === "fulfilled" ? requests.value.filter((r) => r.followUpStatus === "pending").length : null
	};
}
function Dashboard() {
	const { period, setPeriod } = useSalesPeriod();
	const [data, setData] = (0, import_react.useState)();
	const [refresh, setRefresh] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		let live = true;
		setData(void 0);
		load().then((d) => {
			if (live) setData(d);
		});
		return () => {
			live = false;
		};
	}, [refresh]);
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		"aria-label": "Loading dashboard",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-56" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-72" })
		]
	});
	const stats = data.summary?.stats;
	const orders = (data.orders ?? []).filter((row) => includesDay(row.createdAt, period));
	const cards = [
		{
			label: "Drivers",
			count: stats?.drivers,
			icon: Car,
			to: "/admin/driver-directory",
			tone: "bg-brand-100 text-brand-700"
		},
		{
			label: "Agents",
			count: stats?.onRoleAgents,
			icon: UserCog,
			to: "/admin/agents",
			tone: "bg-success-50 text-success-700"
		},
		{
			label: "Franchises",
			count: stats?.offRoleAgents,
			icon: Store,
			to: "/admin/franchises",
			tone: "bg-review-50 text-review-700"
		},
		{
			label: "Total users",
			count: stats?.totalUsers,
			icon: Users,
			to: "/admin/users",
			tone: "bg-highlight-50 text-highlight-700"
		}
	];
	const tasks = [
		{
			label: "New enquiries",
			count: data.enquiries,
			icon: MessageSquareText,
			to: "/admin/enquiries"
		},
		{
			label: "Agent requests",
			count: data.requests,
			icon: ClipboardList,
			to: "/admin/agent-requests"
		},
		{
			label: "Renewals within 30 days",
			count: stats?.upcomingRenewals,
			icon: CalendarClock,
			to: "/admin/drivers"
		},
		{
			label: "Active Safar Suraksha plans",
			count: stats?.activeSafarSuraksha,
			icon: ShieldCheck,
			to: "/admin/drivers"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-bold tracking-tight",
					children: "Dashboard"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-copy-500",
					children: "People and operations"
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => setRefresh((n) => n + 1),
					"aria-label": "Refresh dashboard",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden sm:inline",
						children: "Refresh"
					})]
				})]
			}),
			Object.values(data).includes(null) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "rounded-lg bg-warning-50 p-3 text-sm text-warning-800",
				children: "Some dashboard data is unavailable. Refresh to try again."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4",
				children: cards.map(({ label, count, icon: Icon, tone, to }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to,
					className: cn(panel, "group relative flex flex-col gap-3 p-4 transition hover:border-brand-300 hover:shadow-md sm:flex-row sm:items-center sm:p-5"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("grid size-10 shrink-0 place-items-center rounded-xl sm:size-12", tone),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-6",
								strokeWidth: 1.7
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-medium text-copy-500",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-0.5 text-3xl font-bold tracking-tight tabular-nums",
							children: count?.toLocaleString("en-IN") ?? "—"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "absolute top-4 right-4 size-4 text-copy-400 group-hover:text-primary" })
					]
				}, label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 xl:grid-cols-[1.65fr_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "min-w-0 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold",
							children: "Safar Suraksha sales"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeriodPicker, {
							value: period,
							onChange: setPeriod
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RevenueChart, {
						rows: data.orders,
						period
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: cn(panel, "flex flex-col"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold",
							children: "Operations"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-copy-500",
							children: "Current totals across all dates"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 grid flex-1 divide-y",
							children: tasks.map(({ label, count, icon: Icon, to }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to,
								className: "group flex items-center gap-3 py-3 text-sm font-medium hover:text-primary",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-primary",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-[18px]" })
									}),
									label,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "ml-auto text-lg tabular-nums",
										children: count ?? "—"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "size-4 shrink-0 text-copy-400 group-hover:text-primary" })
								]
							}, label))
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 xl:grid-cols-[1.65fr_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: panel,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-bold",
								children: "Recent applications"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								className: "text-sm font-medium text-primary hover:underline",
								to: "/admin/drivers",
								children: "View all"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-copy-500",
							children: "Selected sales period · IST"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 divide-y",
							children: orders.slice(0, 5).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "grid grid-cols-[1fr_auto] items-center gap-2 py-3 text-sm sm:grid-cols-[1fr_auto_7rem]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "truncate font-semibold",
											children: row.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "truncate text-xs text-copy-500",
											children: [
												row.planName,
												" · ",
												dateLabel(row.createdAt)
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold tabular-nums",
										children: money(row.totalAmount)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: cn("w-fit rounded-full px-2.5 py-1 text-xs font-medium capitalize sm:justify-self-end", row.status === "confirmed" ? "bg-success-50 text-success-800" : row.status === "pending" ? "bg-warning-50 text-warning-800" : "bg-danger-50 text-danger-800"),
										children: row.status
									})
								]
							}, row._id))
						}),
						!orders.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-6 text-sm text-copy-500",
							children: data.orders ? "No applications during this period." : "Applications unavailable."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: panel,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-bold",
								children: "Recent users"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								className: "text-sm font-medium text-primary hover:underline",
								to: "/admin/users",
								children: "View all"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-copy-500",
							children: [
								stats?.activeUsers ?? "—",
								" active users · ",
								stats?.admins ?? "—",
								" ",
								"admins"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 divide-y",
							children: data.summary?.recentUsers.map((user) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-3 py-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-primary",
										children: user.name.slice(0, 1).toUpperCase()
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "truncate font-semibold",
												children: user.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "truncate text-xs text-copy-500",
												children: [
													roles[user.role],
													" · ",
													dateLabel(user.createdAt)
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
												className: "block truncate text-xs text-copy-500 hover:underline",
												href: "mailto:" + user.email,
												children: user.email
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-auto text-xs text-copy-600 capitalize",
										children: user.status
									})
								]
							}, user._id))
						}),
						!data.summary?.recentUsers.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-5 text-sm text-copy-500",
							children: "No recent users available."
						})
					]
				})]
			})
		]
	});
}
//#endregion
export { Dashboard as component };
