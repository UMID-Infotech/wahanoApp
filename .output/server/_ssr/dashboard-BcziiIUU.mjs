import { r as __toESM } from "../_runtime.mjs";
import { n as apiRequest } from "./api-BkJV_GZD.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { At as ArrowRight, Ct as CalendarClock, P as MessageSquareText, f as UserCog, h as Ticket, kt as ArrowUpRight, lt as ClipboardList, s as Users, v as Store, w as RefreshCw, x as ShieldCheck, xt as Car } from "../_libs/lucide-react.mjs";
import { r as cn, t as Button } from "./button-CCy6fQ-1.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { o as salesSeries, r as includesDay, s as useSalesPeriod } from "./period-DvP6su3X.mjs";
import { t as getAgentRequests } from "./agentRequestService-B7yHlniJ.mjs";
import { n as getDriverRegistrations } from "./driverRegistrationService-B40mfPOl.mjs";
import { o as getAdminEnquiries } from "./enquiryService-CNnsjRf3.mjs";
import { t as PeriodPicker } from "./PeriodPicker-BSNLRVbh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-BcziiIUU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getAdminDashboard = async () => {
	const data = await apiRequest("/api/admin/dashboard");
	return {
		stats: data.stats,
		recentUsers: data.recentUsers
	};
};
var money = (amount) => "₹" + amount.toLocaleString("en-IN", { maximumFractionDigits: 2 });
var dateLabel = (iso) => new Date(iso).toLocaleDateString("en-IN", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "Asia/Kolkata"
});
var roles = {
	on_role_agent: "Agent",
	off_role_agent: "Franchise",
	admin: "Admin",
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
function Trend({ series }) {
	const max = Math.max(1, ...series.map((s) => s.amount));
	const visible = series.filter((_, i) => i === 0 || i === series.length - 1 || i % Math.ceil(series.length / 5) === 0 && series.length - i > 2);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				viewBox: "0 0 600 105",
				preserveAspectRatio: "none",
				className: "h-28 w-full",
				role: "img",
				"aria-label": "Confirmed sales by period",
				children: [[
					1,
					35,
					69,
					103
				].map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
					d: "M0 " + y + " H600",
					className: "stroke-brand-400/50",
					strokeDasharray: "4 4"
				}, y)), series.map(({ label, amount }, i) => {
					const step = 600 / series.length, h = amount / max * 99;
					const width = Math.min(40, step * .65);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						className: "fill-paper/85 hover:fill-paper",
						x: step * (i + .5) - width / 2,
						y: 103 - h,
						width,
						height: h,
						rx: Math.min(4, h / 2),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("title", { children: [
							label,
							" · ",
							money(amount)
						] })
					}, label);
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 flex justify-between text-[11px] text-brand-100",
				children: visible.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: i !== 0 && i !== visible.length - 1 ? "hidden sm:inline" : "",
					children: item.label
				}, item.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
				className: "mt-3 text-xs text-brand-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
					className: "cursor-pointer",
					children: "View sales figures"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
					className: "mt-2 grid max-h-40 gap-1 overflow-auto",
					children: series.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: row.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: money(row.amount) })]
					}, row.label))
				})]
			})
		]
	});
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
	const confirmed = orders.filter((row) => row.status === "confirmed");
	const revenue = confirmed.reduce((a, b) => a + Math.round(b.totalAmount * 100), 0) / 100;
	const cards = [
		{
			label: "Drivers",
			count: stats?.drivers,
			icon: Car,
			to: "/admin/users",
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
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl bg-gradient-to-br from-brand-600 via-brand-700 to-brand-900 p-5 text-paper shadow-sm sm:p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-brand-100",
									children: "Confirmed revenue"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 text-3xl font-bold tracking-tight sm:text-4xl",
									children: data.orders ? money(revenue) : "—"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-sm text-brand-100 sm:text-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [data.orders ? confirmed.length : "—", " confirmed"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [data.orders ? orders.length : "—", " applications"] })]
								})]
							}),
							confirmed.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trend, { series: salesSeries(confirmed, period) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "py-12 text-sm",
								children: data.orders ? "No confirmed sales in this period." : "Sales unavailable."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								className: "mt-4 flex items-center gap-2 border-t border-paper/20 pt-3 text-sm hover:underline",
								to: "/admin/coupon-usage",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ticket, { className: "size-4" }),
									data.orders ? orders.filter((x) => x.couponCode).length : "—",
									" ",
									"applications with coupons",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "ml-auto size-4" })
								]
							})
						]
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
