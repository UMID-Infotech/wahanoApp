import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { i as rangeFor, r as periods } from "./period-BiGaIXGv.mjs";
import { i as money, n as date } from "./purchases-CW8QUmoX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payments-9YIPeQoy.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var endpoint = "/api/admin/payments";
var statuses = {
	successful: "Successful",
	pending: "Pending",
	failed: "Failed",
	cancelled: "Cancelled",
	unverified: "Unverified",
	free: "Zero payable"
};
var services = {
	SAFAR_SURAKSHA: "Safar Suraksha",
	REVIEW_RATING: "Review & Rating"
};
var sources = {
	direct: "Direct",
	agent: "Agent",
	franchise: "Franchise",
	unassigned: "Unassigned"
};
var format = (v) => money(v == null ? void 0 : v / 100);
var field = "rounded-lg border bg-card px-3 py-2 text-sm min-w-0";
var initial = {
	q: "",
	status: "",
	source: "",
	service: "",
	...rangeFor("all")
};
function Payments() {
	const [filters, set] = (0, import_react.useState)(initial);
	const [search, type] = (0, import_react.useState)("");
	const [driver, history] = (0, import_react.useState)("");
	const [page, go] = (0, import_react.useState)(1);
	const [id, open] = (0, import_react.useState)("");
	const { mode, ...query } = filters;
	const path = endpoint + (driver ? "/customer/" + driver : "") + "?" + new URLSearchParams({
		...query,
		page: String(page)
	});
	const { data, error, isPending, refetch } = useQuery({
		queryKey: ["payments", path],
		queryFn: () => apiRequest(path),
		retry: false
	});
	function update(values) {
		set({
			...filters,
			...values
		});
		go(1);
		open("");
	}
	function reset(customer = "") {
		history(customer);
		type("");
		update(initial);
	}
	function select(label, options, key) {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			"aria-label": label,
			className: field,
			value: filters[key],
			onChange: (e) => update(key === "mode" ? rangeFor(e.target.value) : { [key]: e.target.value }),
			children: [key !== "mode" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: "",
				children: label
			}), Object.entries(options).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: k,
				children: v
			}, k))]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: driver ? "Customer payment history" : "Payments"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						driver && data?.rows[0]?.name ? data.rows[0].name + " · " : "",
						" ",
						"Filter by attempt date in IST. Collections include verified payments only."
					]
				})] }), driver && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => reset(),
					children: "All payments"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 xl:grid-cols-4",
				onSubmit: (e) => {
					e.preventDefault();
					update({ q: search.trim() });
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "rounded-lg border bg-card px-3 py-2 text-sm min-w-0 sm:col-span-2",
						"aria-label": "Search payments",
						maxLength: 100,
						value: search,
						onChange: (e) => type(e.target.value),
						placeholder: "Name, mobile, partner, order or payment ID"
					}),
					select("All services", services, "service"),
					select("All sources", sources, "source"),
					select("All statuses", statuses, "status"),
					select("Attempt date", periods, "mode"),
					mode === "custom" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: ["from", "to"].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-xs capitalize",
						children: [k, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "date",
							className: field,
							value: filters[k],
							onChange: (e) => update({ [k]: e.target.value })
						})]
					}, k)) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Search"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => reset(driver),
						children: "Clear filters"
					})
				]
			}),
			isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading payments…" }) : error ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				onClick: () => void refetch(),
				children: [error.message, " · Retry"]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
					className: "grid grid-cols-2 gap-3 lg:grid-cols-4",
					children: Object.entries({
						"Verified collection": format(data.collected),
						"Total attempts": data.total,
						...Object.fromEntries(Object.entries(statuses).map(([k, v]) => [v, data.counts[k]]))
					}).map(([label, value], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border p-4 " + (i === 0 ? "bg-brand-800 text-primary-foreground" : "bg-card"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 break-words text-xl font-bold tabular-nums",
							children: value
						})]
					}, label))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "divide-y rounded-xl border bg-card",
					children: [!data.rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "p-6",
						children: "No matching payments."
					}), data.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "p-4 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-expanded": id === r.id,
							className: "grid w-full gap-3 text-left sm:grid-cols-2 lg:grid-cols-4",
							onClick: () => open(id === r.id ? "" : r.id),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "break-words",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: r.name || "Unknown driver" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										r.phone || "—"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									services[r.service] ?? r.service,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									sources[r.source],
									" · ",
									date(r.created)
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "break-all",
									children: [
										r.orderId || "No order ID",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										r.paymentId || "—"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "lg:text-right",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: format(r.amount) }),
										" · ",
										statuses[r.status],
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "underline",
											children: id === r.id ? "Hide details" : "View details"
										})
									]
								})
							]
						}), id === r.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 space-y-4 rounded-xl bg-muted p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
								className: "grid gap-4 sm:grid-cols-3",
								children: Object.entries({
									Plan: r.plan,
									Partner: r.partner,
									Coupon: r.coupon,
									"Original price": format(r.price),
									"Total discount (excluding wallet)": format(r.discount),
									Wallet: format(r.wallet),
									Tax: format(r.tax),
									Payable: format(r.amount),
									"Verified amount": r.status === "successful" ? format(r.amount) : "—",
									"Verified at (IST)": date(r.verified),
									Commission: format(r.commission),
									Reason: r.reason
								}).map(([label, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-muted-foreground",
									children: label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "break-words font-medium",
									children: v || "—"
								})] }, label))
							}), r.driver && !driver && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => reset(r.driver),
								children: "Customer history"
							})]
						})]
					}, r.id))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: page === 1,
							onClick: () => {
								open("");
								go(page - 1);
							},
							children: "Previous"
						}),
						"Page ",
						page,
						" of ",
						Math.max(1, Math.ceil(data.total / 25)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: page * 25 >= data.total,
							onClick: () => {
								open("");
								go(page + 1);
							},
							children: "Next"
						})
					]
				})
			] })
		]
	});
}
//#endregion
export { Payments as component };
