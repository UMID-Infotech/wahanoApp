import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { i as rangeFor, r as periods } from "./period-BiGaIXGv.mjs";
import { r as useScope } from "./scope-B9NbQQzB.mjs";
import { i as money, n as date, t as cell } from "./purchases-CW8QUmoX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Payments-7qjQ9OW2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var url = "/api/admin/payment-requests";
var field$1 = "rounded-lg border bg-card p-2 w-full min-w-0 text-sm";
function Requests() {
	const scope = useScope();
	const { data, isPending, error, refetch } = useQuery({
		queryKey: ["payment-requests"],
		queryFn: () => apiRequest(url)
	});
	const request = (0, import_react.useRef)("");
	const [filter, set] = (0, import_react.useState)("");
	const action = useMutation({
		mutationFn: ({ id, body }) => apiRequest(url + (id ? "/" + id + "/cancel" : ""), {
			method: "POST",
			body
		}),
		onSuccess: () => refetch()
	});
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading requests…" });
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		onClick: () => void refetch(),
		children: [error.message, " · Retry"]
	});
	const available = !scope.id || data.services.some((s) => s._id === scope.id);
	const rows = data.rows.filter((r) => !scope.id || r.service?._id === scope.id);
	const drivers = new Map(data.drivers.map((d) => [d._id, d]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold text-xl",
				children: "Custom payment requests"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm",
				children: "Collection only. A request does not activate a plan or issue rewards. Cancellation is available until checkout starts."
			}),
			!available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This service is unavailable for new requests. Existing requests are listed below." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				className: "grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2",
				onChange: () => {
					request.current = "";
					action.reset();
				},
				onSubmit: (e) => {
					e.preventDefault();
					const form = e.currentTarget;
					const fields = Object.fromEntries(new FormData(form));
					const amountPaise = Math.round(Number(fields["amount"]) * 100);
					request.current ||= crypto.randomUUID();
					action.mutate({ body: {
						driver: fields["driver"],
						service: fields["service"],
						amountPaise,
						purpose: fields["purpose"],
						instructions: fields["instructions"],
						requestKey: request.current
					} }, { onSuccess: () => {
						form.reset();
						request.current = "";
					} });
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					disabled: action.isPending || !available,
					className: "contents",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Driver", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							required: true,
							className: field$1,
							name: "driver",
							defaultValue: "",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select driver"
							}), data.drivers.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: d._id,
								children: [
									d.name,
									" · ",
									d.phone
								]
							}, d._id))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Service", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							required: true,
							className: field$1,
							name: "service",
							defaultValue: scope.id,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select service"
							}), data.services.filter((s) => !scope.id || s._id === scope.id).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s._id,
								children: s.name
							}, s._id))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Amount (₹)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "amount",
							type: "number",
							min: "0.01",
							step: "0.01",
							required: true,
							className: field$1
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Purpose", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "purpose",
							maxLength: 150,
							required: true,
							className: field$1
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "sm:col-span-2",
							children: ["Instructions", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								name: "instructions",
								maxLength: 1e3,
								className: field$1
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Create request"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: action.error?.message ?? (action.data ? "Request status · " + action.data.status : "")
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				"aria-label": "Filter requests",
				placeholder: "Search driver, purpose, status or gateway ID",
				className: field$1,
				value: filter,
				onChange: (e) => set(e.target.value)
			}),
			!rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No payment requests." }),
			rows.map((r) => {
				const d = drivers.get(r.driver);
				if (![
					d?.name,
					d?.phone,
					r.purpose,
					r.status,
					r.driver,
					...(r.history ?? []).flatMap((h) => [h.paymentId, h.orderId])
				].join(" ").toLowerCase().includes(filter.trim().toLowerCase())) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
					className: "rounded-xl border p-4 text-sm break-words",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
							className: "cursor-pointer",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									d?.name ?? r.driver,
									" · ",
									money(r.amountPaise / 100)
								] }),
								" ",
								"· ",
								r.service?.name ?? "Unassigned",
								" · ",
								r.status,
								" ·",
								" ",
								date(r.createdAt),
								" · ",
								r.purpose
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "my-2",
							children: [
								r.service?.name,
								" · ",
								r.instructions
							]
						}),
						r.history?.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							date(h.at),
							" · ",
							h.note,
							" ",
							h.orderId,
							" ",
							h.paymentId
						] }, i)),
						r.status === "pending" && !r.orderReady && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: action.isPending,
							onClick: () => {
								if (window.confirm("Cancel this payment request?")) action.mutate({ id: r._id });
							},
							children: "Cancel request"
						})
					]
				}, r._id);
			})
		]
	});
}
function Balances() {
	const scope = useScope();
	const { data, error, refetch } = useQuery({
		queryKey: ["finance-balances", scope.id],
		queryFn: () => apiRequest("/api/admin/payments/balances?serviceId=" + scope.id)
	});
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		onClick: () => void refetch(),
		children: [error.message, " · Retry"]
	});
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading balances…" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-semibold",
				children: "Wallet & partner withdrawals"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "All customers · All time · Outstanding coins include locked coins." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: Object.entries({
					"Coins issued": data.issued,
					"Coins redeemed": data.redeemed,
					"Coins outstanding": data.outstanding,
					"Coins locked": data.locked
				}).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: field$1,
					children: [
						k,
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: v })
					]
				}, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Withdrawal requests"
			}),
			[
				"pending",
				"approved",
				"paid",
				"rejected"
			].map((k) => {
				const row = data.withdrawals.find((w) => w._id === k);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border bg-card p-2 w-full min-w-0 text-sm capitalize",
					children: [
						k,
						" · ",
						row?.count ?? 0,
						" requests ·",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: money((row?.amount ?? 0) / 100) })
					]
				}, k);
			})
		]
	});
}
var endpoint = "/api/admin/payments";
var statuses = {
	successful: "Successful",
	pending: "Pending",
	failed: "Failed",
	cancelled: "Cancelled",
	unverified: "Unverified",
	free: "Zero payable"
};
var defaults = {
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
	const { user } = useAuth();
	const can = (key) => user?.role === "admin" || user?.reviewPermissions?.includes(key);
	const [tab, select] = (0, import_react.useState)("Transactions");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			className: "flex flex-wrap gap-2",
			children: [
				"Transactions",
				"Wallet & withdrawals",
				...can("requests") ? ["Payment requests"] : []
			].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: tab === t ? "default" : "outline",
				onClick: () => select(t),
				children: t
			}, t))
		}), tab === "Wallet & withdrawals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Balances, {}) : tab === "Payment requests" && can("requests") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Requests, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Transactions, { allowExport: !!can("export") })]
	});
}
function Transactions({ allowExport }) {
	const [exportError, showError] = (0, import_react.useState)("");
	const [filters, set] = (0, import_react.useState)(initial);
	const [search, type] = (0, import_react.useState)("");
	const [driver, history] = (0, import_react.useState)("");
	const [page, go] = (0, import_react.useState)(1);
	const [id, open] = (0, import_react.useState)("");
	const scope = useScope();
	const services = {
		...defaults,
		...Object.fromEntries(scope.services.map((s) => [s.code, s.name]))
	};
	const { mode, ...query } = filters;
	if (scope.code) query.service = scope.code;
	const path = endpoint + (driver ? "/customer/" + driver : "") + "?" + new URLSearchParams({
		...query,
		page: String(page)
	});
	const { data, error, isPending, refetch } = useQuery({
		queryKey: ["payments", path],
		queryFn: () => apiRequest(path),
		retry: false
	});
	async function download() {
		showError("");
		try {
			const lines = [[
				"Attempt IST",
				"Customer",
				"Service",
				"Plan or purpose",
				"Source",
				"Partner",
				"Order",
				"Payment",
				"Status",
				"Payable INR",
				"Verified INR",
				"Discount INR",
				"Wallet INR",
				"GST INR",
				"Cost INR",
				"Cost source",
				"Commission INR",
				"Verified IST",
				"Reason"
			], ...(await apiRequest("/api/admin/payments/export?" + new URLSearchParams({
				...query,
				...driver ? { driver } : {}
			}))).rows.map((r) => [
				date(r.created),
				r.name,
				services[r.service] ?? r.service,
				r.plan ?? r.request,
				r.source,
				r.partner,
				r.orderId,
				r.paymentId,
				r.status,
				r.amount / 100,
				r.status === "successful" ? r.amount / 100 : 0,
				r.discount / 100,
				r.wallet / 100,
				r.tax / 100,
				r.cost == null ? "" : r.cost / 100,
				r.costSource,
				(r.commission ?? 0) / 100,
				date(r.verified),
				r.reason
			])];
			const link = document.createElement("a");
			link.href = URL.createObjectURL(new Blob(["﻿" + lines.map((row) => row.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
			link.download = "wahano-payments.csv";
			link.click();
			setTimeout(() => URL.revokeObjectURL(link.href), 1e3);
		} catch {
			showError("Could not export payments. Check permissions and retry.");
		}
	}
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
					!scope.shared && select("All services", services, "service"),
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
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-xl border bg-card p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Financial summary · current filters"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm",
							children: "Successful and zero-payable orders only. Commission is counted on verified paid sales."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-2 sm:grid-cols-3",
							children: Object.entries({
								Discounts: data.totals.discount,
								"Wallet redeemed": data.totals.wallet,
								Tax: data.totals.tax,
								"Recorded cost": data.totals.cost,
								"Commission generated": data.totals.commission,
								"Commission paid": data.totals.paid,
								"Commission outstanding": data.totals.commission - data.totals.paid
							}).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: field,
								children: [
									k,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: format(v) })
								]
							}, k))
						}),
						!!data.totals.missingCost && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Cost missing on ",
							data.totals.missingCost,
							" orders."
						] }),
						allowExport && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => void download(),
							children: "Export filtered CSV"
						}),
						" ",
						exportError
					]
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
									"Custom request": r.request,
									Verification: r.evidence,
									"Last update (IST)": date(r.observed ?? r.verified ?? r.created),
									"Recorded cost": format(r.cost),
									"Cost source": r.costSource,
									"Commission status": r.commission && r.status === "successful" ? r.paidOut ? "Paid" : "Outstanding" : "—",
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
export { Payments as t };
