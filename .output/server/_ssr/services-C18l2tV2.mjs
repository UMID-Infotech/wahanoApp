import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { D as Plus, h as Trash2, j as Pencil } from "../_libs/lucide-react.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { t as Input } from "./input-CiIRTtxB.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-CPZ62iGm.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, o as AlertDialogFooter, r as AlertDialogCancel, t as AlertDialog } from "./alert-dialog-Ds6izStL.mjs";
import { n as getServices, r as saveService, t as deleteService } from "./serviceMaster-B5xml9mn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/services-C18l2tV2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var base = "/api/admin/review-prices";
var money = (n) => (n / 100).toLocaleString("en-IN", {
	style: "currency",
	currency: "INR"
});
function ReviewPrices({ back }) {
	const { data, refetch, isError, isPending } = useQuery({
		queryKey: ["review-prices"],
		queryFn: () => apiRequest(base)
	});
	const [rate, edit] = (0, import_react.useState)(null), [price, setPrice] = (0, import_react.useState)(""), [cost, setCost] = (0, import_react.useState)(""), [busy, lock] = (0, import_react.useState)(false), [error, fail] = (0, import_react.useState)("");
	function open(row) {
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
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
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
			isPending ? "Loading…" : isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: () => refetch(),
				children: "Retry"
			}) : rate ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-5 rounded-xl border bg-card p-5",
				onSubmit: async (e) => {
					e.preventDefault();
					lock(true);
					fail("");
					try {
						await apiRequest(base + (rate._id ? "/" + rate._id : ""), {
							method: rate._id ? "PUT" : "POST",
							body: {
								name: rate.name,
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
							})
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
			}) : data?.plans.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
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
						" · ",
						item.active ? "Active" : "Inactive"
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => open(item),
					children: "Edit pricing"
				})]
			}, item._id))
		]
	});
}
var blank = {
	_id: "",
	name: "",
	slug: "",
	code: "",
	description: "",
	icon: "",
	image: "",
	displayOrder: 0,
	isActive: false,
	webVisible: true,
	mobileVisible: true,
	purchaseEnabled: false,
	comingSoon: false
};
function ServiceManager() {
	const [prices, showPrices] = (0, import_react.useState)(false);
	const [services, update] = (0, import_react.useState)([]);
	const [editing, edit] = (0, import_react.useState)(null);
	const [target, confirm] = (0, import_react.useState)(null);
	const [busy, lock] = (0, import_react.useState)(false);
	const [loading, load] = (0, import_react.useState)(true);
	const [error, fail] = (0, import_react.useState)("");
	const [message, notice] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!loading) return;
		let active = true;
		getServices(true).then((data) => {
			if (active) update(data);
		}).catch((err) => {
			if (active) fail(err.message);
		}).finally(() => {
			if (active) load(false);
		});
		return () => {
			active = false;
		};
	}, [loading]);
	function clear() {
		fail("");
		notice("");
	}
	if (prices) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewPrices, { back: () => showPrices(false) });
	async function remove() {
		if (!target) return;
		lock(true);
		clear();
		try {
			await deleteService(target._id);
			update((old) => old.filter((s) => s._id !== target._id));
			notice(target.name + " deleted.");
		} catch (err) {
			fail(err instanceof Error ? err.message : "Delete failed.");
		} finally {
			lock(false);
			confirm(null);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold tracking-tight sm:text-3xl",
					children: "Manage Services"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Control availability, visibility and new purchases."
				})] }), !editing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					disabled: loading,
					onClick: () => {
						clear();
						edit(blank);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add Service"]
				})]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm text-success-700",
				children: message
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex flex-wrap items-center gap-3 text-sm text-danger",
				children: [error, !editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => {
						clear();
						load(true);
					},
					children: "Refresh list"
				})]
			}),
			editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceEditor, {
				initial: editing,
				cancel: () => {
					clear();
					edit(null);
				},
				saved: (service) => {
					update((old) => [...old.filter((s) => s._id !== service._id), service].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)));
					edit(null);
					notice(service.name + " saved.");
				}
			}, editing._id) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-hidden rounded-xl border bg-card shadow-sm",
				children: [loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-6",
					role: "status",
					children: "Loading services…"
				}) : !services.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-6",
					children: error ? "Unable to display services." : "No services yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: [
					"Service",
					"Code",
					"Status",
					"Order",
					"Actions"
				].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: h === "Actions" ? "text-right" : "",
					children: h
				}, h)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: s.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: s.slug
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-mono text-xs",
						children: s.code
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full px-2 py-1 text-xs font-semibold " + (s.isActive ? "bg-success-50 text-success-800" : "bg-muted text-muted-foreground"),
						children: !s.isActive ? "Inactive" : s.comingSoon ? "Coming soon" : !s.purchaseEnabled ? "Sales paused" : "Active"
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: s.displayOrder }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-end gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => {
									clear();
									edit(s);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit"]
							}),
							s.code === "REVIEW_RATING" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "outline",
								onClick: () => showPrices(true),
								children: "Pricing"
							}),
							s.builtIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "inline-flex min-w-20 items-center justify-center whitespace-nowrap text-xs text-muted-foreground",
								children: "Built-in"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "destructive",
								size: "sm",
								onClick: () => confirm(s),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Delete"]
							})
						]
					}) })
				] }, s._id)) })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "border-t p-4 text-xs text-muted-foreground",
					children: "Built-in services can be deactivated. Reassign linked FAQs before deleting a custom service."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: !!target,
				onOpenChange: (open) => {
					if (!open && !busy) confirm(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
						"Delete ",
						target?.name,
						"?"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: "This permanently removes the service from the catalogue. This action cannot be undone." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
						disabled: busy,
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "destructive",
						disabled: busy,
						onClick: remove,
						children: busy ? "Deleting…" : "Delete service"
					})] })
				] })
			})
		]
	});
}
function ServiceEditor({ initial, cancel, saved }) {
	const [item, set] = (0, import_react.useState)(initial);
	const [busy, lock] = (0, import_react.useState)(false);
	const [error, fail] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "space-y-5 rounded-xl border bg-card p-5 shadow-sm",
		onSubmit: async (e) => {
			e.preventDefault();
			lock(true);
			fail("");
			try {
				saved(await saveService(item));
			} catch (err) {
				fail(err instanceof Error ? err.message : "Unable to save service.");
				lock(false);
			}
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-bold",
				children: item._id ? "Edit Service" : "Add Service"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Service codes are permanent. Inactive services hide their public FAQs."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				disabled: busy,
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					[
						"name",
						"code",
						"slug",
						"description",
						"icon",
						"image"
					].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm capitalize",
						children: [k, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							required: [
								"name",
								"code",
								"slug"
							].includes(k),
							disabled: k === "code" && !!item._id || k === "slug" && item.builtIn,
							value: item[k],
							pattern: k === "code" ? "[A-Z][A-Z0-9_]{1,59}" : k === "slug" ? "[a-z0-9]+(-[a-z0-9]+)*" : void 0,
							title: k === "code" ? "Start with a letter. Use 2–60 uppercase letters, digits or underscores." : k === "slug" ? "Use lowercase letters, digits and single hyphens." : void 0,
							placeholder: k === "code" ? "SERVICE_CODE" : k === "slug" ? "service-slug" : "",
							onChange: (e) => set({
								...item,
								[k]: k === "code" ? e.target.value.toUpperCase() : e.target.value
							})
						})]
					}, k)),
					!item.builtIn && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [[
						[
							"pricePaise",
							"Selling price (₹)",
							100
						],
						[
							"costPaise",
							"Service purchase cost (₹)",
							100
						],
						[
							"gstPercent",
							"GST (%)",
							1
						],
						[
							"validityDays",
							"Validity (days)",
							1
						]
					].map(([key, title, factor]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm",
						children: [title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							step: key === "validityDays" ? 1 : .01,
							min: key === "validityDays" ? 1 : 0,
							max: key === "gstPercent" ? 100 : key === "validityDays" ? 36500 : 1e7,
							required: item.pricePaise !== void 0 || item.costPaise !== void 0,
							defaultValue: item[key] === void 0 ? "" : item[key] / factor,
							onChange: (e) => set({
								...item,
								[key]: e.target.value === "" ? void 0 : factor === 100 ? Math.round(Number(e.target.value) * 100) : Number(e.target.value)
							})
						})]
					}, key)), item.pricePaise !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "rounded-lg bg-muted p-3 text-sm sm:col-span-2",
						children: [
							"Payable ₹",
							((item.pricePaise + Math.round(item.pricePaise * (item.gstPercent ?? 0) / 100)) / 100).toFixed(2),
							" ",
							item.costPaise !== void 0 && " · Margin before commission ₹" + ((item.pricePaise - item.costPaise) / 100).toFixed(2)
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm",
						children: ["Display order", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							required: true,
							type: "number",
							min: "0",
							value: item.displayOrder,
							onChange: (e) => set({
								...item,
								displayOrder: Number(e.target.value)
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: item.isActive,
							onChange: (e) => set({
								...item,
								isActive: e.target.checked
							})
						}), "Active service"]
					}),
					[
						["webVisible", "Show on website"],
						["mobileVisible", "Show on mobile app"],
						["purchaseEnabled", "Allow new purchases"],
						["comingSoon", "Coming soon"]
					].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: item[key],
							onChange: (e) => set({
								...item,
								[key]: e.target.checked
							})
						}), label]
					}, key)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground sm:col-span-2",
						children: "Coming soon pauses purchases. Existing customers keep their access."
					})
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-danger",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					disabled: busy,
					onClick: cancel,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: busy,
					children: busy ? "Saving…" : item._id ? "Save changes" : "Create service"
				})]
			})
		]
	});
}
var SplitComponent = ServiceManager;
//#endregion
export { SplitComponent as component };
