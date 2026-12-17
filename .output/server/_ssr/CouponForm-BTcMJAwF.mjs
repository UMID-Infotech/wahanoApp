import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-akYOgVWB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { r as ROLE_LABELS } from "./auth-BUnA4EVc.mjs";
import { t as getServices } from "./serviceMaster-BPqZJcLm.mjs";
import { r as getAgents } from "./agentService-DiQrPG59.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CouponForm-BTcMJAwF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CODE_PATTERN = /^[A-Z0-9_-]{3,30}$/;
var AMOUNT_MAX = 1e6;
var OWNER_OPTIONS = [
	{
		value: "admin",
		label: "Admin"
	},
	{
		value: "agent",
		label: "Agent"
	},
	{
		value: "franchise",
		label: "Wahano Franchise"
	}
];
var STATUS_OPTIONS = [{
	value: "active",
	label: "Active"
}, {
	value: "inactive",
	label: "Inactive"
}];
var selectClass = "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
function CouponForm({ mode, initialCoupon, onSubmit }) {
	const isEdit = mode === "edit";
	const currentAgentId = initialCoupon?.agent?._id ?? "";
	const [agents, setAgents] = (0, import_react.useState)([]);
	const [agentsState, setAgentsState] = (0, import_react.useState)("loading");
	const [owner, setOwner] = (0, import_react.useState)(initialCoupon?.agent?.role === "off_role_agent" ? "franchise" : initialCoupon?.partnerId ? "agent" : "admin");
	const [agentId, setAgentId] = (0, import_react.useState)(currentAgentId);
	const [code, setCode] = (0, import_react.useState)(initialCoupon?.code ?? "");
	const [amount, setAmount] = (0, import_react.useState)(initialCoupon ? String(initialCoupon.discountAmount) : "");
	const [status, setStatus] = (0, import_react.useState)(initialCoupon?.status ?? "active");
	const [error, setError] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getAgents().then((list) => {
			if (cancelled) return;
			setAgents(list.filter((agent) => agent.status === "active" || agent._id === currentAgentId));
			setAgentsState("ready");
		}).catch(() => {
			if (!cancelled) setAgentsState("error");
		});
		return () => {
			cancelled = true;
		};
	}, [currentAgentId]);
	const isAgentCoupon = owner !== "admin";
	const [search, setSearch] = (0, import_react.useState)("");
	const [services, setServices] = (0, import_react.useState)([]);
	const [all, setAll] = (0, import_react.useState)(initialCoupon?.allServices ?? false);
	const [selected, setSelected] = (0, import_react.useState)(initialCoupon?.serviceIds ?? []);
	const [until, setUntil] = (0, import_react.useState)(initialCoupon?.expiresOn ?? "");
	const [limit, setLimit] = (0, import_react.useState)(String(initialCoupon?.maxUses ?? ""));
	const [per, setPer] = (0, import_react.useState)(String(initialCoupon?.perCustomer ?? ""));
	(0, import_react.useEffect)(() => {
		let active = true;
		getServices(true).then((list) => {
			if (!active) return;
			setServices(list);
			if (!initialCoupon?.serviceIds.length) setSelected(list.filter((x) => x.code === "SAFAR_SURAKSHA").map((x) => x._id));
		}).catch(() => {
			if (active) setError("Could not load services.");
		});
		return () => {
			active = false;
		};
	}, [initialCoupon]);
	const handleOwnerChange = (value) => {
		setOwner(value);
		setSearch("");
		setAgentId("");
	};
	const validate = () => {
		if (!services.length || !all && !selected.length) return "Select at least one service.";
		if ([limit, per].some((x) => x && (!Number.isSafeInteger(+x) || +x < 1))) return "Limits must be positive whole numbers.";
		if (per && limit && +per > +limit) return "Customer limit cannot exceed total uses.";
		if (isAgentCoupon && !agentId) return "Please select a partner.";
		if (!CODE_PATTERN.test(code)) return "Coupon code must be 3-30 characters: letters, numbers, - or _.";
		const value = Number(amount);
		if (!amount || !Number.isFinite(value) || value < 1 || Math.abs(value * 100 - Math.round(value * 100)) > 1e-6 || value > AMOUNT_MAX) return "Enter at least ₹1 with up to two decimal places.";
		return "";
	};
	const handleSubmit = async (event) => {
		event.preventDefault();
		if (isSaving) return;
		const validationError = validate();
		if (validationError) {
			setError(validationError);
			return;
		}
		setError("");
		setIsSaving(true);
		try {
			await onSubmit({
				owner: isAgentCoupon ? "agent" : "admin",
				allServices: all,
				serviceIds: all ? [] : selected,
				expiresOn: until || null,
				maxUses: limit ? +limit : null,
				perCustomer: per ? +per : null,
				code,
				...isAgentCoupon ? { agentId } : {},
				discountAmount: Number(amount),
				status
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save coupon.");
			setIsSaving(false);
		}
	};
	const agentHint = agentsState === "loading" ? "Loading agents..." : agentsState === "error" ? "Could not load agents. Please refresh the page." : agents.length === 0 ? "No active agents yet. Add or activate an agent first." : "Select an active partner. Commission follows Business Rules.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Coupon details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: isAgentCoupon ? "Commission follows Business Rules for verified paid sales." : "An admin coupon gives the driver a discount. No agent earns commission on it." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		noValidate: true,
		className: "space-y-5",
		children: [
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "space-y-2",
				disabled: isSaving,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "text-sm font-medium leading-none",
					children: "Coupon for"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-4 pt-1",
					role: "radiogroup",
					"aria-label": "Coupon for",
					children: OWNER_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: `coupon-owner-${option.value}`,
						className: "flex cursor-pointer items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: `coupon-owner-${option.value}`,
							type: "radio",
							name: "coupon-owner",
							value: option.value,
							checked: owner === option.value,
							onChange: () => handleOwnerChange(option.value),
							className: "h-4 w-4 accent-primary"
						}), option.label]
					}, option.value))
				})]
			}),
			isAgentCoupon && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "coupon-agent",
						children: "Partner"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "search",
						placeholder: "Search partner by name, mobile or email",
						value: search,
						onChange: (e) => {
							setSearch(e.target.value);
							setAgentId("");
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						id: "coupon-agent",
						value: agentId,
						onChange: (e) => setAgentId(e.target.value),
						disabled: isSaving || agentsState !== "ready" || agents.length === 0,
						className: selectClass,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select a partner"
						}), agents.filter((a) => a.role === (owner === "franchise" ? "off_role_agent" : "on_role_agent") && [
							a.name,
							a.email,
							a.phone
						].join(" ").toLowerCase().includes(search.trim().toLowerCase())).map((agent) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: agent._id,
							children: [
								agent.name,
								" · ",
								agent.phone,
								" — ",
								ROLE_LABELS[agent.role],
								agent.status === "active" ? "" : " (inactive)"
							]
						}, agent._id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: agentHint
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "coupon-code",
						children: "Coupon code"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "coupon-code",
						value: code,
						onChange: (e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "")),
						placeholder: isAgentCoupon ? "e.g. RAMESH100" : "e.g. WELCOME100",
						maxLength: 30,
						autoComplete: "off",
						disabled: isSaving,
						className: "font-mono uppercase"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Letters, numbers, - and _ only. The driver types this at checkout."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "coupon-amount",
							children: "Customer discount (₹)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex h-9 items-center rounded-md border border-input px-3 text-sm text-muted-foreground",
								children: "₹"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "coupon-amount",
								type: "number",
								inputMode: "decimal",
								min: 1,
								max: AMOUNT_MAX,
								step: "0.01",
								value: amount,
								onChange: (e) => setAmount(e.target.value),
								placeholder: "e.g. 100",
								disabled: isSaving
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: isAgentCoupon ? "Applied before GST. Partner commission is calculated separately." : "Taken off the driver's total."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "coupon-status",
						children: "Status"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						id: "coupon-status",
						value: status,
						onChange: (e) => setStatus(e.target.value),
						disabled: isSaving,
						className: selectClass,
						children: STATUS_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: option.value,
							children: option.label
						}, option.value))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "space-y-3 rounded-lg border p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "text-sm font-semibold",
						children: "Applicable services"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: all,
							onChange: (e) => setAll(e.target.checked)
						}), "All services, including future services"]
					}),
					services.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							disabled: all,
							checked: all || selected.includes(x._id),
							onChange: (e) => setSelected(e.target.checked ? [...selected, x._id] : selected.filter((id) => id !== x._id))
						}), x.name]
					}, x._id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-2 text-sm",
						children: ["Valid through (IST)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "date",
							value: until,
							onChange: (e) => setUntil(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-2 text-sm",
						children: ["Total uses", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							min: "1",
							placeholder: "Unlimited",
							value: limit,
							onChange: (e) => setLimit(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "space-y-2 text-sm",
						children: ["Uses per mobile", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "number",
							min: "1",
							placeholder: "Unlimited",
							value: per,
							onChange: (e) => setPer(e.target.value)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Leave expiry and limits blank for unrestricted use. Confirmed ₹0 purchases also use a coupon."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-3 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					type: "button",
					variant: "outline",
					disabled: isSaving,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin/coupons",
						children: "Cancel"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: isSaving,
					children: isSaving ? "Saving..." : isEdit ? "Update coupon" : "Save coupon"
				})]
			})
		]
	}) })] });
}
//#endregion
export { CouponForm as t };
