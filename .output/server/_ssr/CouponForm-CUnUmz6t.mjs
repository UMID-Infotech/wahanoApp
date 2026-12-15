import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { lt as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-B5539ZTX.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, o as CardDescription, s as CardHeader, t as Alert } from "./card-Clhp9C7q.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { r as ROLE_LABELS } from "./auth-Dj8-dzaH.mjs";
import { r as getAgents } from "./agentService-CSd7kEFa.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CouponForm-CUnUmz6t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var CODE_PATTERN = /^[A-Z0-9_-]{3,30}$/;
var AMOUNT_MAX = 1e6;
var OWNER_OPTIONS = [{
	value: "admin",
	label: "Admin"
}, {
	value: "agent",
	label: "Agent"
}];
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
	const [owner, setOwner] = (0, import_react.useState)(initialCoupon ? initialCoupon.agent ? "agent" : "admin" : "admin");
	const [agentId, setAgentId] = (0, import_react.useState)(currentAgentId);
	const [code, setCode] = (0, import_react.useState)(initialCoupon?.code ?? "");
	const [amount, setAmount] = (0, import_react.useState)(initialCoupon ? String(initialCoupon.commissionAmount) : "");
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
	const isAgentCoupon = owner === "agent";
	const handleOwnerChange = (value) => {
		setOwner(value);
		if (value === "admin") setAgentId("");
	};
	const validate = () => {
		if (isAgentCoupon && !agentId) return "Please select an agent.";
		if (!CODE_PATTERN.test(code)) return "Coupon code must be 3-30 characters: letters, numbers, - or _.";
		const value = Number(amount);
		if (!amount || !Number.isFinite(value) || value <= 0 || value > AMOUNT_MAX) return "Please enter a valid amount greater than 0.";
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
				owner,
				code,
				...isAgentCoupon ? { agentId } : {},
				commissionAmount: Number(amount),
				status
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save coupon.");
			setIsSaving(false);
		}
	};
	const agentHint = agentsState === "loading" ? "Loading agents..." : agentsState === "error" ? "Could not load agents. Please refresh the page." : agents.length === 0 ? "No active agents yet. Add or activate an agent first." : "Only active agents are listed.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Coupon details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: isAgentCoupon ? "The agent can share this code with drivers and earns the amount on each use." : "An admin coupon gives the driver a discount. No agent earns commission on it." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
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
					className: "flex gap-6 pt-1",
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
						children: "Agent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						id: "coupon-agent",
						value: agentId,
						onChange: (e) => setAgentId(e.target.value),
						disabled: isSaving || agentsState !== "ready" || agents.length === 0,
						className: selectClass,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select an agent"
						}), agents.map((agent) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: agent._id,
							children: [
								agent.name,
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
							children: "Amount (₹)"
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
							children: isAgentCoupon ? "Taken off the driver's total. The agent earns the same amount." : "Taken off the driver's total."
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
