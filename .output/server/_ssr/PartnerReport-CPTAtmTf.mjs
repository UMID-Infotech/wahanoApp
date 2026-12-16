import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { t as Input } from "./input-CiIRTtxB.mjs";
import { r as ROLE_LABELS } from "./auth-C1kPm0Sp.mjs";
import { n as getAgentById, r as getAgents } from "./agentService-DiQrPG59.mjs";
import { n as stamp, t as select } from "./accessFormat-Bq2UkExd.mjs";
import { r as PagedList } from "./AdminControls-CKzgtu2f.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PartnerReport-CPTAtmTf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var day = (v) => new Date(Date.parse(v) + 198e5).toISOString().slice(0, 10);
function totals(rows) {
	const sum = (key, status) => rows.reduce((acc, s) => acc + (!status || s.status === status ? Math.round(s[key] * 100) : 0), 0) / 100;
	const earned = sum("commission"), paid = sum("commission", "paid"), unpaid = Math.round((earned - paid) * 100) / 100, approved = sum("commission", "approved"), pending = sum("commission", "pending");
	return {
		count: rows.length,
		revenue: sum("amount"),
		earned,
		paid,
		unpaid,
		approved,
		pending,
		available: Math.round((unpaid - pending - approved) * 100) / 100
	};
}
function useSales(partner) {
	const [from, start] = (0, import_react.useState)(""), [to, end] = (0, import_react.useState)(""), [service, choose] = (0, import_react.useState)("");
	const { data, error, isPending } = useQuery({
		queryKey: ["partner-report", partner],
		queryFn: () => apiRequest("/api/admin/partner-report" + (partner ? "?partner=" + partner : "")),
		refetchOnMount: "always"
	});
	const rows = (data?.rows ?? []).filter((s) => (!service || s.service === service) && (!from || day(s.date) >= from) && (!to || day(s.date) <= to));
	const grouped = /* @__PURE__ */ new Map();
	for (const r of rows) {
		const list = grouped.get(r.partner) ?? [];
		list.push(r);
		grouped.set(r.partner, list);
	}
	return {
		rows,
		data,
		grouped,
		controls: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end gap-3 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid min-w-0 gap-1",
					children: ["Service", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: select + " min-w-0 max-w-full",
						value: service,
						onChange: (e) => choose(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All services"
						}), data?.services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: s.code,
							children: s.name
						}, s.code))]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid min-w-0 gap-1",
					children: ["From (IST)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						max: to,
						value: from,
						onChange: (e) => start(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid min-w-0 gap-1",
					children: ["To (IST)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "date",
						min: from,
						value: to,
						onChange: (e) => end(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => {
						start("");
						end("");
						choose("");
					},
					children: "Reset"
				}),
				from && to && from > to && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					role: "alert",
					children: "End date must follow start."
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					role: "alert",
					children: error.message
				})
			]
		}),
		isPending,
		error,
		key: from + to + service
	};
}
var money = (n) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
function Metrics({ values }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4",
		children: Object.entries(values).map(([title, value], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 rounded-xl border p-4 shadow-sm " + (i === 0 ? "bg-primary text-primary-foreground" : "bg-card"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium opacity-80",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 break-words text-xl font-bold tracking-tight",
				children: value
			})]
		}, title))
	});
}
var tabs = [
	"Overview",
	"Sales",
	"Commissions",
	"Withdrawals"
];
function PartnerReport({ id }) {
	const [tab, change] = (0, import_react.useState)(id ? 0 : 2), [query, search] = (0, import_react.useState)(""), [status, filter] = (0, import_react.useState)("");
	const report = useSales(id);
	const profiles = useQuery({
		queryKey: ["partner-names", id],
		queryFn: async () => id ? [await getAgentById(id)] : getAgents()
	});
	if (report.isPending || profiles.isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading partner details…" });
	if (!report.data || !profiles.data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		children: "Unable to load partner details. Refresh to retry."
	});
	const names = new Map(profiles.data.map((a) => [a._id, a.name]));
	const a = id ? profiles.data[0] : void 0;
	const { month, rates, services } = report.data;
	const matches = report.rows.filter((r) => (!status || r.status === status) && [
		names.get(r.partner),
		r.number,
		r.driver,
		r.reference,
		r.plan
	].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
	const rows = tab === 3 ? matches.filter((r) => r.requestedAt) : matches;
	const t = totals(rows);
	const count = report.data.rows.filter((r) => r.service === "SAFAR_SURAKSHA" && day(r.date).startsWith(month)).length;
	const target = rates.target;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			a && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				className: "text-sm font-semibold text-primary",
				to: a.role === "on_role_agent" ? "/admin/agents" : "/admin/franchises",
				children: ["← ", a.role === "on_role_agent" ? "Agents" : "Franchises"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: a?.name ?? "Partner commissions"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: a ? (a.role === "on_role_agent" ? "Internal agent" : ROLE_LABELS.off_role_agent) + " · " + a.status : "Verified paid sales and partner balances"
				})] }), a && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin/agents/$id/edit",
						params: { id: a._id },
						children: "Edit profile"
					})
				})]
			}),
			a && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: tabs.map((title, k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: tab === k ? "default" : "outline",
					onClick: () => {
						change(k);
						filter("");
						search("");
					},
					children: title
				}, title))
			}),
			a && tab === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 rounded-2xl border bg-card p-5 text-sm sm:grid-cols-2 xl:grid-cols-3",
				children: Object.entries({
					Contact: a.phone,
					Email: a.email,
					Location: [a.city, a.state].filter(Boolean).join(", "),
					Registered: stamp(a.createdAt),
					"Referral code": a.coupon && a.coupon.code + " · " + a.coupon.status,
					"Customer discount": a.coupon && money(a.coupon.discountAmount)
				}).map(([key, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 break-words",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: key
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: v || "—" })]
				}, key))
			}), a.role === "off_role_agent" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3 rounded-2xl border bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-semibold",
						children: [
							"Safar Suraksha · Monthly target · ",
							month,
							" IST"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
							count,
							" / ",
							target,
							" sales"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [Math.max(0, target - count), " remaining"] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("progress", {
						"aria-label": "Monthly target",
						className: "h-3 w-full accent-primary",
						value: Math.min(count, target),
						max: target
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							"Next sale",
							" ",
							money((count >= target ? rates.aboveTargetPaise : rates.franchisePaise) / 100),
							" ",
							"· After target ",
							money(rates.aboveTargetPaise / 100),
							" · Earned this month",
							" ",
							money(totals(report.data.rows.filter((r) => r.service === "SAFAR_SURAKSHA" && day(r.date).startsWith(month))).earned)
						]
					})
				]
			})] }),
			report.controls,
			tab !== 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					className: "max-w-md",
					placeholder: "Search partner, driver, sale or transaction",
					value: query,
					onChange: (e) => search(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Withdrawal status",
					className: "h-10 rounded-lg border bg-surface px-3 text-sm",
					value: status,
					onChange: (e) => filter(e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "",
						children: "All statuses"
					}), [
						"available",
						"pending",
						"approved",
						"paid",
						"rejected"
					].filter((k) => tab !== 3 || k !== "available").map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: k,
						children: k
					}, k))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metrics, { values: {
				Earned: money(t.earned),
				Sales: t.count,
				"Revenue collected": money(t.revenue),
				"Total unpaid": money(t.unpaid),
				"Available to request": money(t.available),
				Requested: money(t.pending),
				"Approved, awaiting payment": money(t.approved),
				Paid: money(t.paid)
			} }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Balances use the selected sale dates. Rejected amounts are available to request again."
			}),
			tab !== 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
				rows,
				empty: "No matching sales.",
				children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y rounded-2xl border bg-card px-4",
					children: items.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 py-4 text-sm sm:grid-cols-2 xl:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 break-words",
								children: [
									!id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										className: "font-semibold text-primary",
										to: "/admin/partners/$id",
										params: { id: r.partner },
										children: names.get(r.partner) || "Partner"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: r.driver }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: r.number
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: stamp(r.date) })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: services.find((s) => s.code === r.service)?.name ?? r.service }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: r.plan }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [money(r.amount), " collected"] })
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [money(r.commission), " commission"] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									"Sale #",
									r.ordinal,
									" ·",
									" ",
									r.version ? "Rule v" + r.version : "Legacy rate"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "capitalize text-primary",
									children: r.status
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 break-words text-xs leading-5",
								children: [
									r.requestedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Requested · ", stamp(r.requestedAt)] }),
									r.approvedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Approved · ", stamp(r.approvedAt)] }),
									r.processedAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										r.status === "paid" ? "Paid" : "Rejected",
										" ·",
										" ",
										stamp(r.processedAt)
									] }),
									r.reference && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Ref · ", r.reference] }),
									r.reason && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Reason · ", r.reason] }),
									r.previous?.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										"Prior request · ",
										stamp(p.requestedAt),
										" · Rejected ·",
										" ",
										p.reason
									] }, i))
								]
							})
						]
					}, r.service + r.number))
				})
			}, report.key + tab + status + query)
		]
	});
}
//#endregion
export { useSales as i, PartnerReport as n, totals as r, Metrics as t };
