import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { I as Pencil, j as Plus } from "../_libs/lucide-react.mjs";
import { i as getAdminSafarSurakshaPlans } from "./safarSurakshaPlanService-CfAcnrxM.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-pYlRlcWo.mjs";
import { r as useScope } from "./scope-B9NbQQzB.mjs";
import { r as saveService, t as getAdminCatalog } from "./serviceMaster-3Gy1UAPu.mjs";
import { n as ImageHint } from "./ImageGuidance-NZeNWBzY.mjs";
import { i as money, n as date } from "./purchases-CW8QUmoX.mjs";
import { t as IconPicker } from "./IconPicker-mxJNH7de.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ServiceManager-B743yXIB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function serviceIdentifiers(name) {
	const words = name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().match(/[a-z0-9]+/g) ?? [];
	const slug = words.join("-").slice(0, 100).replace(/-+$/, "");
	const raw = words.join("_").toUpperCase();
	return {
		slug,
		code: (!raw ? "" : /^[A-Z]/.test(raw) && raw.length > 1 ? raw : "SERVICE_" + raw).slice(0, 60).replace(/_+$/, "")
	};
}
var fields = [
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
];
var safar = "/api/admin/safar-suraksha/plans/";
var review = "/api/admin/review-prices";
function describe(t) {
	return "Price " + money(t.pricePaise == null ? void 0 : t.pricePaise / 100) + " · Cost " + money(t.costPaise == null ? void 0 : t.costPaise / 100) + " · GST " + (t.gstPercent ?? "—") + "% · " + (t.validityDays ?? "—") + " days";
}
async function load(code) {
	if (code === "SAFAR_SURAKSHA") return (await getAdminSafarSurakshaPlans()).filter((p) => !p.serviceCode || p.serviceCode === "SAFAR_SURAKSHA").map((p) => ({
		id: p._id,
		name: p.name.en,
		...p.providerPlanId != null ? { providerPlanId: p.providerPlanId } : {},
		active: p.status === "active",
		updatedAt: p.updatedAt,
		pricePaise: Math.round(p.price.amount * 100),
		...p.purchaseCostPaise != null ? { costPaise: p.purchaseCostPaise } : {},
		validityDays: p.validityDays ?? {
			month: 30,
			quarter: 90,
			year: 365
		}[p.price.period ?? "year"],
		gstPercent: p.price.gstPercent ?? 0
	}));
	if (code !== "REVIEW_RATING") return [];
	const { plans } = await apiRequest(review);
	return plans.map((p) => ({
		...p,
		id: p._id,
		validityDays: p.days,
		active: !!p.active
	}));
}
function useServiceTerms(initial) {
	const query = useQuery({
		queryKey: ["service-terms", initial.code],
		enabled: !!initial.builtIn,
		queryFn: () => load(initial.code),
		retry: false,
		gcTime: 0,
		refetchOnWindowFocus: false
	});
	const [id, select] = (0, import_react.useState)("");
	const plans = query.data ?? [];
	const plan = plans.find((p) => p.id === id) ?? plans.find((p) => p.active) ?? plans[0];
	const base = initial.builtIn ? plan : initial;
	const [draft, set] = (0, import_react.useState)(null);
	const terms = draft ?? base ?? {};
	const changed = !!base && fields.some(([k]) => terms[k] !== base[k]);
	const module = !initial.builtIn ? "services" : initial.code === "SAFAR_SURAKSHA" ? "plans" : "review-prices";
	const target = initial.builtIn ? plan?.id : initial._id;
	function confirmPrice() {
		return !changed || window.confirm("Save pricing for " + (plan?.name || initial.name || "this service") + "?\n" + (initial._id ? "Previous · " + describe(base ?? {}) + "\n" : "") + "New · " + describe(terms) + "\nExisting purchases keep their original terms.");
	}
	async function savePlan() {
		if (!changed || !plan) return;
		const { pricePaise, costPaise, gstPercent, validityDays } = terms;
		const body = {
			pricePaise,
			costPaise,
			gstPercent,
			updatedAt: plan.updatedAt
		};
		if (module === "plans") await apiRequest(safar + plan.id + "/pricing", {
			method: "PATCH",
			body: {
				...body,
				validityDays
			}
		});
		else await apiRequest("/api/admin/review-prices/" + plan.id, {
			method: "PUT",
			body: {
				...body,
				days: validityDays,
				name: plan.name,
				active: plan.active
			}
		});
	}
	return {
		editor: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			initial.builtIn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sm:col-span-2",
				children: query.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading plans…" }) : query.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => void query.refetch(),
					children: "Plans unavailable · Retry"
				}) : !plan ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"No plans yet. Add a plan in",
					" ",
					module === "plans" ? "Plans & Services" : "Plans & pricing",
					"."
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "grid gap-1 text-sm",
					children: ["Select plan", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "w-full rounded-lg border bg-card p-2",
						value: plan.id,
						onChange: (e) => {
							if (changed && !window.confirm("Discard unsaved price changes and switch plans?")) return;
							set(null);
							select(e.target.value);
						},
						children: plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: p.id,
							children: [
								p.name,
								" · ",
								p.validityDays,
								" days",
								p.providerPlanId ? " · Lawyered #" + p.providerPlanId : "",
								p.active ? "" : " · Inactive"
							]
						}, p.id))
					})]
				})
			}),
			fields.map(([key, title, factor]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "grid gap-1 text-sm",
				children: [title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "number",
					disabled: !base,
					step: key === "validityDays" ? 1 : .01,
					min: key === "validityDays" ? 1 : 0,
					max: key === "gstPercent" ? 100 : key === "validityDays" ? 36500 : 1e7,
					required: changed || !initial.builtIn && fields.some(([k]) => terms[k] != null),
					defaultValue: terms[key] == null ? "" : terms[key] / factor,
					onChange: (e) => set({
						...terms,
						[key]: e.target.value === "" ? void 0 : factor === 100 ? Math.round(Number(e.target.value) * 100) : Number(e.target.value)
					})
				}, target ?? "empty")]
			}, key)),
			terms.pricePaise != null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-lg bg-muted p-3 text-sm sm:col-span-2",
				children: [
					"Payable",
					" ",
					money((terms.pricePaise + Math.round(terms.pricePaise * (terms.gstPercent ?? 0) / 100)) / 100),
					" ",
					"· Margin before commission",
					" ",
					money(terms.costPaise == null ? void 0 : (terms.pricePaise - terms.costPaise) / 100)
				]
			})
		] }),
		confirmPrice,
		savePlan,
		values: Object.fromEntries(fields.map(([key]) => [key, terms[key]])),
		historyPath: target ? module + "/" + target : ""
	};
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
function ServiceManager({ create = true, modify = true } = {}) {
	const scope = useScope();
	const [options, setOptions] = (0, import_react.useState)([]);
	const [services, update] = (0, import_react.useState)([]);
	const [editing, edit] = (0, import_react.useState)(null);
	const [loading, load] = (0, import_react.useState)(true);
	const [error, fail] = (0, import_react.useState)("");
	const [message, notice] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!loading) return;
		let active = true;
		getAdminCatalog().then((data) => {
			if (active) {
				update(data.services);
				setOptions(data.integrationOptions ?? []);
			}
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
				})] }), create && !editing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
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
						scope.refresh();
					},
					children: "Refresh list"
				})]
			}),
			editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceEditor, {
				initial: editing,
				options,
				cancel: () => {
					clear();
					edit(null);
					load(true);
					scope.refresh();
				},
				saved: (service) => {
					scope.refresh();
					update((old) => [...old.filter((s) => s._id !== service._id), service].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)));
					edit(null);
					notice(service.name + " saved.");
				}
			}, editing._id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-hidden rounded-xl border bg-card shadow-sm",
				children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-6",
					role: "status",
					children: "Loading services…"
				}) : !services.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "p-6",
					children: error ? "Unable to display services." : "No services yet."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRow, { children: [
					"Service",
					"Code",
					"Selling price",
					"Purchase cost",
					"GST",
					"Status",
					"Order",
					"Actions"
				].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: h === "Actions" ? "text-right" : "",
					children: h
				}, h)) }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: s.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: s.slug
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: options.find((o) => o.workflow === s.integration)?.label ?? (s.serviceType === "third_party" ? "Provider not connected" : "No automatic activation")
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-mono text-xs",
						children: s.code
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: s.builtIn ? "Plan-wise" : money(s.pricePaise == null ? void 0 : s.pricePaise / 100) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: s.builtIn ? "Plan-wise" : money(s.costPaise == null ? void 0 : s.costPaise / 100) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: s.builtIn ? "Plan-wise" : s.gstPercent == null ? "—" : s.gstPercent + "%" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full px-2 py-1 text-xs font-semibold " + (s.isActive ? "bg-success-50 text-success-800" : "bg-muted text-muted-foreground"),
						children: !s.isActive ? "Inactive" : s.comingSoon ? "Coming soon" : !s.purchaseEnabled ? "Sales paused" : "Active"
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: s.displayOrder }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-end gap-2",
						children: modify && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => {
								clear();
								edit(s);
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit"]
						})
					}) })
				] }, s._id)) })] })
			})
		]
	});
}
function ServiceEditor({ options, initial, cancel, saved }) {
	const [item, set] = (0, import_react.useState)(initial);
	const pricing = useServiceTerms(initial);
	const compatible = options.filter((o) => o.kind === item.serviceType && (item.builtIn ? o.code === item.code : o.code === null));
	const binding = compatible.find((o) => o.workflow === item.integration);
	const blocked = item.serviceType === "third_party" && !binding;
	const [persisted, remember] = (0, import_react.useState)(initial);
	const [manual, mark] = (0, import_react.useState)({
		code: !!initial._id,
		slug: !!initial._id
	});
	function editField(k, value) {
		if (k === "name") {
			const generated = serviceIdentifiers(value);
			set({
				...item,
				name: value,
				code: manual.code ? item.code : generated.code,
				slug: manual.slug ? item.slug : generated.slug
			});
			return;
		}
		if (k === "code" || k === "slug") mark({
			...manual,
			[k]: true
		});
		set({
			...item,
			[k]: k === "code" ? value.toUpperCase() : value
		});
	}
	const [iconBusy, setIconBusy] = (0, import_react.useState)(false);
	const [busy, lock] = (0, import_react.useState)(false);
	const [error, fail] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "space-y-5 rounded-xl border bg-card p-5 shadow-sm",
		onSubmit: async (e) => {
			e.preventDefault();
			if (busy || iconBusy) return;
			if (!item.serviceType) {
				fail("Choose a service type.");
				return;
			}
			if (blocked && item.purchaseEnabled) {
				fail("Turn off new purchases until an integration is available.");
				return;
			}
			if (!pricing.confirmPrice()) return;
			let metadataSaved = false;
			lock(true);
			fail("");
			try {
				let result = persisted;
				if (!item.builtIn || JSON.stringify(item) !== JSON.stringify(persisted)) {
					result = await saveService(item.builtIn ? item : {
						...item,
						...pricing.values
					});
					metadataSaved = true;
					remember(result);
					set(result);
				}
				await pricing.savePlan();
				saved(result);
			} catch (err) {
				fail((metadataSaved ? "Service details saved. Plan pricing could not be saved. " : "") + (err instanceof Error ? err.message : "Unable to save service."));
				lock(false);
			}
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-bold",
				children: item._id ? "Edit Service" : "Add Service"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: item.builtIn ? "Select a plan to manage its price and validity." : item._id ? "Changing the slug changes the public URL." : "Enter a name to suggest a code and slug. You can edit either field."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				disabled: busy,
				className: "grid gap-4 sm:grid-cols-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "space-y-2 sm:col-span-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "text-sm font-medium",
								children: "Service type *"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-5",
								children: ["third_party", "wahano"].map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "radio",
										name: "serviceType",
										value: type,
										required: true,
										disabled: !!item.builtIn,
										checked: item.serviceType === type,
										onChange: () => set({
											...item,
											serviceType: type,
											integration: null,
											badgeRequests: false,
											externalServiceId: "",
											purchaseEnabled: false
										})
									}), type === "third_party" ? "Third Party Service" : "WAHANO Service"]
								}, type))
							}),
							item.serviceType && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4 grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "grid content-start gap-1 text-sm",
									children: [
										"Service integration",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: "h-10 w-full rounded-md border bg-card px-3 disabled:opacity-80",
											value: binding?.workflow ?? "",
											disabled: item.builtIn || !compatible.length,
											onChange: (e) => set({
												...item,
												integration: e.target.value || null,
												badgeRequests: e.target.value === "manual_badge"
											}),
											children: [!item.builtIn && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: compatible.length ? "No automatic activation" : "No compatible integration available"
											}), compatible.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: o.workflow,
												children: o.label
											}, o.workflow))]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted-foreground",
											children: item.builtIn ? "Linked to the existing service workflow." : blocked ? "Save as a listing. Purchases stay off until a provider is connected." : item.badgeRequests ? "Admin approval is required after a driver applies." : "Manual payment requests only settle the bill."
										})
									]
								}), item.serviceType === "third_party" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "grid gap-1 text-sm",
									children: [
										"Service ID",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											maxLength: 100,
											value: item.externalServiceId ?? "",
											placeholder: "Provider service ID, if assigned",
											onChange: (e) => set({
												...item,
												externalServiceId: e.target.value
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-muted-foreground",
											children: "Use the provider’s service identifier. Keep product IDs and API credentials separate."
										})
									]
								})]
							})
						]
					}),
					[
						"name",
						"code",
						"slug",
						"description",
						"icon",
						"image"
					].map((k) => k === "icon" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(IconPicker, {
						endpoint: "/api/admin/service-icons",
						value: item.icon ?? "",
						busy: iconBusy,
						setBusy: setIconBusy,
						onChange: (icon) => set((prev) => ({
							...prev,
							icon
						}))
					}, k) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm capitalize",
						children: [
							k,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: [
									"name",
									"code",
									"slug"
								].includes(k),
								disabled: (k === "code" || k === "slug") && !!item.builtIn,
								value: item[k],
								pattern: k === "code" ? "[A-Z][A-Z0-9_]{1,59}" : k === "slug" ? "[a-z0-9]+(-[a-z0-9]+)*" : void 0,
								title: k === "code" ? "Start with a letter. Use 2–60 uppercase letters, digits or underscores." : k === "slug" ? "Use lowercase letters, digits and single hyphens." : void 0,
								placeholder: k === "code" ? "SERVICE_CODE" : k === "slug" ? "service-slug" : "",
								onChange: (e) => editField(k, e.target.value)
							}),
							k === "image" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageHint, { kind: "webCard" }) : null
						]
					}, k)),
					pricing.editor,
					pricing.historyPath && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(History$1, { path: pricing.historyPath }, pricing.historyPath),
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
							disabled: key === "purchaseEnabled" && blocked && !item.purchaseEnabled,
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
					disabled: busy || iconBusy,
					children: busy ? "Saving…" : item._id ? "Save changes" : "Create service"
				})]
			})
		]
	});
}
function History$1({ path }) {
	const [open, show] = (0, import_react.useState)(false);
	const q = useQuery({
		queryKey: ["price-history", path],
		enabled: open,
		gcTime: 0,
		queryFn: () => apiRequest("/api/admin/price-history/" + path)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		className: "text-sm sm:col-span-2",
		onToggle: (e) => show(e.currentTarget.open),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
			className: "cursor-pointer font-medium text-primary",
			children: "Price change history"
		}), q.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "History unavailable." }) : q.data ? q.data.history.length ? q.data.history.map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-2 rounded-lg border p-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
					date(h.at),
					" · ",
					h.identity
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Before · ", describe(h.before)] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["After · ", describe(h.after)] })
			]
		}, i)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No recorded price changes." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading…" })]
	});
}
//#endregion
export { ServiceManager as t };
