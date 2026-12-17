import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { t as Input } from "./input-CiIRTtxB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ReviewPrices-CttPvMZb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var base = "/api/admin/review-prices";
var money = (n) => (n / 100).toLocaleString("en-IN", {
	style: "currency",
	currency: "INR"
});
function ReviewPrices({ back }) {
	const [search, find] = (0, import_react.useState)(""), [status, filter] = (0, import_react.useState)(""), [history, show] = (0, import_react.useState)("");
	const log = useQuery({
		queryKey: ["pricing-log", history],
		enabled: !!history,
		queryFn: () => apiRequest("/api/admin/review-prices/" + history + "/history")
	});
	const { data, refetch, isError, isPending } = useQuery({
		queryKey: ["review-prices"],
		gcTime: 0,
		queryFn: () => apiRequest(base)
	});
	const [rate, edit] = (0, import_react.useState)(null), [price, setPrice] = (0, import_react.useState)(""), [cost, setCost] = (0, import_react.useState)(""), [busy, lock] = (0, import_react.useState)(false), [error, fail] = (0, import_react.useState)("");
	function open(row) {
		show("");
		edit(row ?? {
			name: "",
			_id: "",
			days: 30,
			pricePaise: 0,
			costPaise: 0,
			gstPercent: 0,
			active: false
		});
		setPrice(row ? String(row.pricePaise / 100) : "");
		setCost(row ? String(row.costPaise / 100) : "");
		fail("");
	}
	const paise = Math.round(Number(price) * 100), vendor = Math.round(Number(cost) * 100);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [back && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: back,
					disabled: busy,
					children: "← Services"
				}), !rate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => open(),
					children: "Add duration"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Review & rating pricing"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Each plan has its own validity. Prices exclude GST. These settings do not start subscriptions."
			}),
			!rate && data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					placeholder: "Search by plan name or days",
					value: search,
					onChange: (e) => find(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					"aria-label": "Plan status",
					className: "rounded border p-2",
					value: status,
					onChange: (e) => filter(e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All plans"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "true",
							children: "Active"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "false",
							children: "Inactive"
						})
					]
				})]
			}), !data.available && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Purchases are disabled in service settings." })] }),
			isPending ? "Loading…" : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: () => refetch(),
				children: "Retry"
			}) : rate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-5 rounded-xl border bg-card p-5",
				onSubmit: async (e) => {
					e.preventDefault();
					const previous = data?.plans.find((p) => p._id === rate._id);
					if ((!previous || previous.days !== rate.days || previous.pricePaise !== paise || previous.costPaise !== vendor || previous.gstPercent !== rate.gstPercent) && !window.confirm("Save pricing for " + rate.name + "? " + money(paise) + " · Cost " + money(vendor) + " · GST " + rate.gstPercent + "% · " + rate.days + " days")) return;
					lock(true);
					fail("");
					try {
						await apiRequest(base + (rate._id ? "/" + rate._id : ""), {
							method: rate._id ? "PUT" : "POST",
							body: {
								updatedAt: rate.updatedAt,
								name: rate.name,
								features: rate.features?.filter((x) => x.trim()),
								benefits: rate.benefits?.filter((x) => x.trim()),
								days: rate.days,
								pricePaise: paise,
								costPaise: vendor,
								gstPercent: rate.gstPercent,
								active: rate.active
							}
						});
						await refetch();
						edit(null);
					} catch (e) {
						fail(e instanceof Error ? e.message : "Save failed.");
					} finally {
						lock(false);
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "grid gap-5 text-sm sm:grid-cols-2",
						disabled: busy,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Plan name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: true,
								value: rate.name,
								maxLength: 120,
								onChange: (e) => edit({
									...rate,
									name: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Validity (days)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: true,
								type: "number",
								min: 1,
								max: 36500,
								value: rate.days || "",
								onChange: (e) => edit({
									...rate,
									days: Number(e.target.value)
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Selling price (₹)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								required: true,
								min: 0,
								step: ".01",
								value: price,
								onChange: (e) => setPrice(e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Service purchase cost (₹)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								required: true,
								min: 0,
								step: ".01",
								value: cost,
								onChange: (e) => setCost(e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["GST (%)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "number",
								min: 0,
								max: 100,
								required: true,
								step: ".01",
								value: rate.gstPercent,
								onChange: (e) => edit({
									...rate,
									gstPercent: Number(e.target.value)
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: rate.active,
									onChange: (e) => edit({
										...rate,
										active: e.target.checked
									})
								}), "Active plan"]
							}),
							["features", "benefits"].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "capitalize",
								children: [
									k,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "normal-case text-muted-foreground",
										children: "(one per line)"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										className: "block w-full rounded-md border p-2",
										rows: 4,
										value: rate[k]?.join("\n") ?? "",
										onChange: (e) => edit({
											...rate,
											[k]: e.target.value.split("\n")
										})
									})
								]
							}, k))
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg bg-muted p-3 text-sm",
						children: [
							"Payable ",
							money(paise + Math.round(paise * rate.gstPercent / 100)),
							" ",
							"· Margin before commission ",
							money(paise - vendor)
						]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							children: "Save pricing"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							disabled: busy,
							onClick: () => edit(null),
							children: "Cancel"
						})]
					})
				]
			}) : data?.plans.filter((p) => (!status || String(!!p.active) === status) && (p.name + " " + p.days).toLowerCase().includes(search.trim().toLowerCase())).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-semibold",
						children: [
							item.name,
							" · ",
							item.days,
							" days"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							money(item.pricePaise),
							" + ",
							item.gstPercent,
							"% GST · Cost",
							" ",
							money(item.costPaise),
							" ·",
							" ",
							item.active ? "Active" : "Inactive"
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => show(history === item._id ? "" : item._id),
						children: "History"
					}),
					history === item._id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "order-last w-full text-sm",
						children: log.isPending ? "Loading…" : log.isError ? "History unavailable" : log.data?.history.length ? log.data.history.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							new Date(h.at).toLocaleString("en-IN"),
							" ·",
							" ",
							h.identity,
							" · ",
							h.action,
							" ",
							h.after?.name,
							" ",
							h.after?.pricePaise != null && money(h.after.pricePaise),
							" ",
							"· ",
							h.after?.days,
							" days ·",
							" ",
							h.after?.active ? "Active" : "Inactive"
						] }, h.at)) : "No changes recorded."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => open(item),
						children: "Edit pricing"
					})
				]
			}, item._id))
		]
	});
}
//#endregion
export { ReviewPrices as t };
