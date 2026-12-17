import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Gt as ArrowRight, It as CalendarClock, Y as LockKeyhole, a as WalletCards, yt as Coins } from "../_libs/lucide-react.mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { a as SheetHeader, n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-BV1RdD2G.mjs";
import { r as useScope } from "./scope-B9NbQQzB.mjs";
import { r as PagedList, t as AdminSearch } from "./AdminControls-BbaBBjuF.mjs";
import { n as stamp, t as select } from "./accessFormat-Bq2UkExd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Wallet-Bh0gR6eD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var money = (paise) => (paise / 100).toLocaleString("en-IN", {
	style: "currency",
	currency: "INR",
	minimumFractionDigits: 0,
	maximumFractionDigits: 2
});
var n = (value) => value.toLocaleString("en-IN");
function Stats({ items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
		children: Object.entries(items).map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border bg-surface p-4 shadow-sm min-w-0 break-words",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-copy-600",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xl font-bold tracking-tight tabular-nums mt-2",
				children: value
			})]
		}, label))
	});
}
function Directory() {
	const scope = useScope();
	const { data, error, refetch } = useQuery({
		queryKey: ["admin-wallets", scope.id],
		queryFn: () => apiRequest("/api/admin/wallets?serviceId=" + scope.id),
		gcTime: 0,
		refetchInterval: 6e4
	});
	const [q, search] = (0, import_react.useState)(""), [filter, set] = (0, import_react.useState)(""), [driver, open] = (0, import_react.useState)(null);
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		role: "alert",
		children: [
			error.message,
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: () => void refetch(),
				children: "Retry"
			})
		]
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading wallets…" });
	const rows = data.accounts.filter((a) => [a.name, a.phone].join(" ").toLowerCase().includes(q.trim().toLowerCase()) && (!filter || (filter === "available" ? a.available : filter === "locked" ? a.locked : filter === "reserved" ? a.reserved : !a.unused)));
	const sum = (key) => rows.reduce((t, r) => t + r[key], 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "Driver wallets"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-copy-600",
					children: [
						"Balances and rewards for matching drivers · 1 coin =",
						" ",
						money(data.rules.coinPaise)
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/admin/business-rules",
						children: ["Business rules ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
					})
				})]
			}),
			scope.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Coins earned and outstanding are grouped by issuing service. Redemptions use the spending service. Account-wide reservations are excluded." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 xl:grid-cols-[1fr_2fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col justify-between gap-4 rounded-xl bg-primary p-5 text-primary-foreground shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletCards, {}), "Outstanding wallet value"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-3xl break-words",
							children: money(sum("unused") * data.rules.coinPaise)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm",
							children: [n(sum("unused")), " unused coins"]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stats, { items: {
					"Total wallets": n(rows.length),
					"Coins issued": n(sum("earned")),
					Redeemed: n(sum("redeemed")),
					Locked: n(sum("locked")),
					Available: n(sum("available")),
					"In checkout": n(sum("reserved"))
				} })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border bg-surface p-4 shadow-sm space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 sm:flex-row",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
							value: q,
							onChange: search,
							placeholder: "Driver name or mobile"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: select,
							"aria-label": "Balance filter",
							value: filter,
							onChange: (e) => set(e.target.value),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "All balances"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "available",
									children: "Available coins"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "locked",
									children: "Locked coins"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "reserved",
									children: "In checkout"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "empty",
									children: "Zero balance"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => {
								search("");
								set("");
							},
							children: "Reset filters"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
					rows,
					empty: "No matching wallets.",
					children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "divide-y",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hidden grid-cols-[1.5fr_1fr_1fr_1fr_1fr_1.5fr_7rem] gap-2 rounded-lg bg-muted p-3 text-xs font-semibold lg:grid",
							children: [
								"Driver",
								"Unused",
								"Locked",
								"Available",
								"Value",
								"Next unlock",
								"Details"
							].map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: x }, x))
						}), items.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 items-center gap-2 py-3 text-sm tabular-nums lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_1.5fr_7rem] lg:px-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "col-span-2 min-w-0 break-words lg:col-span-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: a.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-copy-600",
										children: a.phone
									})]
								}),
								Object.entries({
									Unused: n(a.unused),
									Locked: n(a.locked),
									Available: n(a.available),
									Value: money(a.value),
									"Next unlock": stamp(a.next)
								}).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "break-words",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
										className: "block text-copy-500 lg:hidden",
										children: k
									}), v]
								}, k)),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									onClick: () => open(a),
									children: "View wallet"
								})
							]
						}, a.id))]
					})
				}, q + ":" + filter)]
			}),
			driver && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: true,
				onOpenChange: (v) => {
					if (!v) open(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					className: "w-full overflow-y-auto sm:max-w-3xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: driver.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, { children: ["Driver wallet · ", driver.phone] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletView, { id: driver.id })]
				})
			})
		]
	});
}
function WalletView({ id }) {
	const { user } = useAuth();
	const scope = useScope();
	const [tab, choose] = (0, import_react.useState)("history");
	const { data, error, refetch } = useQuery({
		queryKey: [
			"wallet-detail",
			user?.id,
			id,
			scope.id
		],
		queryFn: () => apiRequest(id ? "/api/admin/wallets/" + id + "?serviceId=" + scope.id : "/api/driver/wallet"),
		gcTime: 0,
		refetchInterval: 6e4
	});
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		role: "alert",
		children: [
			error.message,
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: () => void refetch(),
				children: "Retry"
			})
		]
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading wallet…" });
	const { account: a, rules: r, batches, entries } = data;
	const upcoming = batches.filter((b) => b.status === "Locked");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto mt-4 max-w-5xl space-y-4",
		children: [
			!id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "My Wallet"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "flex flex-wrap items-center justify-between gap-5 rounded-xl bg-primary p-5 text-primary-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Coins, { size: 18 }), "Available to spend"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "my-2 text-3xl font-bold",
						children: money(a.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [n(a.available), " coins"] })
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { size: 16 }),
							n(a.locked),
							" locked"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarClock, { size: 16 }), a.next ? "Next unlock · " + stamp(a.next) : "No upcoming unlocks"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stats, { items: {
				"Total earned": n(a.earned),
				"Total redeemed": n(a.redeemed),
				"Unused coins": n(a.unused)
			} }),
			!!a.reserved && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "status",
				children: [a.reserved, " coins reserved for checkout."]
			}),
			!!a.expired && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [n(a.expired), " coins expired."] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border bg-surface p-4 shadow-sm text-sm leading-relaxed",
				children: [
					"Earn",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						n(r.coins),
						" ",
						r.coins === 1 ? "coin" : "coins"
					] }),
					" ",
					"per ",
					money(r.spendPaise),
					" of the discounted price before GST. New coins unlock after ",
					r.unlockMonths,
					" months. 1 coin = ",
					money(r.coinPaise),
					".",
					" ",
					r.autoRedeem ? "Available coins apply automatically at checkout." : "Automatic redemption is off.",
					" ",
					r.expiryMonths ? "New coins expire " + r.expiryMonths + " months after unlocking." : "New coins do not expire.",
					" ",
					r.minCoins > 0 && "Minimum: " + n(r.minCoins) + " coins.",
					" ",
					r.maxPercent < 100 && "Redemption limit: " + r.maxPercent + "%."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border bg-surface p-4 shadow-sm space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: Object.entries({
						history: "Transactions",
						batches: "Purchase batches",
						upcoming: "Upcoming (" + upcoming.length + ")"
					}).map(([k, title]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						"aria-pressed": k === tab,
						variant: tab === k ? "default" : "outline",
						onClick: () => choose(k),
						children: title
					}, k))
				}), tab === "history" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
					rows: entries,
					empty: "No wallet transactions yet.",
					children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y",
						children: items.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap justify-between gap-3 py-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 break-words",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: e.service ?? "Purchase" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										e.purchase,
										" · ",
										stamp(e.at)
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-copy-500",
										children: ["Transaction · ", e.id]
									}),
									e.unlockAt && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs",
										children: [
											e.status,
											" · Unlock ",
											stamp(e.unlockAt)
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-right",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
									className: e.kind === "credit" ? "text-success-800" : "text-copy-800",
									children: [
										e.kind === "credit" ? "+" : "−",
										n(e.coins),
										" coins"
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: money(e.value) })]
							})]
						}, e.id))
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
					rows: tab === "upcoming" ? upcoming : batches,
					empty: "No coin batches here.",
					children: (items) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y",
						children: items.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 break-words py-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: b.service ?? "Purchase" }),
									" · ",
									b.purchase,
									" ·",
									" ",
									b.status
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									n(b.remaining),
									" of ",
									n(b.issued),
									" coins remaining"
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs",
									children: [
										"Unlock ",
										stamp(b.unlockAt),
										" ",
										b.expiresAt && "· Expiry " + stamp(b.expiresAt)
									]
								})
							]
						}, b.id))
					})
				}, tab)]
			})
		]
	});
}
//#endregion
export { WalletView as n, Directory as t };
