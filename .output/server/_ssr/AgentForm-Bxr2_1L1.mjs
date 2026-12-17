import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert, O as RefreshCw } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { t as Textarea } from "./textarea-Bsumkz2q.mjs";
import { r as ROLE_LABELS } from "./auth-BUnA4EVc.mjs";
import { n as getCitiesForState, t as INDIA_STATES } from "./indiaStatesCities-BofnJcDX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AgentForm-Bxr2_1L1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LIMITS = {
	nameMin: 2,
	nameMax: 100,
	emailMax: 254,
	passwordMin: 8,
	passwordMax: 72,
	messageMin: 5,
	messageMax: 1e3
};
var COUPON_CODE_PATTERN = /^[A-Z0-9_-]{3,30}$/;
var COUPON_CODE_MAX = 30;
var DISCOUNT_MAX = 1e6;
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PHONE_PATTERN = /^[6-9]\d{9}$/;
var ROLE_OPTIONS = [{
	value: "off_role_agent",
	label: ROLE_LABELS.off_role_agent
}, {
	value: "on_role_agent",
	label: "Agent"
}];
var STATUS_OPTIONS = [{
	value: "active",
	label: "Active"
}, {
	value: "inactive",
	label: "Inactive"
}];
var COUPON_STATUS_OPTIONS = [{
	value: "active",
	label: "Active"
}, {
	value: "inactive",
	label: "Inactive"
}];
var selectClass = "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
var randomDigits = () => String(Math.floor(Math.random() * 900) + 100);
var buildCouponCode = (name, digits) => {
	const letters = name.replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase();
	return letters ? `${letters}${digits}` : "";
};
function AgentForm({ mode, initialAgent, onSubmit, defaultRole }) {
	const isEdit = mode === "edit";
	const [name, setName] = (0, import_react.useState)(initialAgent?.name ?? "");
	const [email, setEmail] = (0, import_react.useState)(initialAgent?.email ?? "");
	const [phone, setPhone] = (0, import_react.useState)(initialAgent?.phone ?? "");
	const [password, setPassword] = (0, import_react.useState)("");
	const [role, setRole] = (0, import_react.useState)(initialAgent?.role ?? defaultRole ?? "on_role_agent");
	const [status, setStatus] = (0, import_react.useState)(initialAgent ? initialAgent.status === "active" ? "active" : "inactive" : "active");
	const [state, setState] = (0, import_react.useState)(initialAgent?.state ?? "");
	const [city, setCity] = (0, import_react.useState)(initialAgent?.city ?? "");
	const [message, setMessage] = (0, import_react.useState)(initialAgent?.message ?? "");
	const [digits, setDigits] = (0, import_react.useState)(randomDigits);
	const [customCode, setCustomCode] = (0, import_react.useState)(initialAgent?.coupon?.code ?? null);
	const [discount, setDiscount] = (0, import_react.useState)(initialAgent?.coupon ? String(initialAgent.coupon.discountAmount) : "");
	const [couponStatus, setCouponStatus] = (0, import_react.useState)(initialAgent?.coupon?.status ?? "active");
	const [error, setError] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const cities = (0, import_react.useMemo)(() => getCitiesForState(state), [state]);
	const autoCode = buildCouponCode(name, digits);
	const couponCode = customCode ?? autoCode;
	const isCodeCustom = customCode !== null;
	const handleStateChange = (value) => {
		setState(value);
		setCity("");
	};
	const handleCodeChange = (value) => {
		setCustomCode(value.toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, COUPON_CODE_MAX));
	};
	const handleRegenerate = () => {
		setCustomCode(null);
		setDigits(randomDigits());
	};
	const validate = () => {
		const trimmedName = name.trim();
		if (trimmedName.length < LIMITS.nameMin || trimmedName.length > LIMITS.nameMax) return "Please enter the agent's full name.";
		const trimmedEmail = email.trim();
		if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > LIMITS.emailMax) return "Please enter a valid email address.";
		if (!PHONE_PATTERN.test(phone)) return "Please enter a valid 10-digit mobile number.";
		if ((!isEdit || password.length > 0) && (password.length < LIMITS.passwordMin || password.length > LIMITS.passwordMax)) return `Password must be between ${LIMITS.passwordMin} and ${LIMITS.passwordMax} characters.`;
		if (!state) return "Please select a state.";
		if (!city) return "Please select a city.";
		if (!COUPON_CODE_PATTERN.test(couponCode)) return "Coupon code must be 3-30 characters: letters, numbers, - or _.";
		const discountValue = Number(discount);
		if (!discount || !Number.isFinite(discountValue) || discountValue <= 0 || discountValue > DISCOUNT_MAX) return "Please enter a valid discount greater than 0.";
		const trimmedMessage = message.trim();
		if (trimmedMessage.length < LIMITS.messageMin || trimmedMessage.length > LIMITS.messageMax) return `Message must be between ${LIMITS.messageMin} and ${LIMITS.messageMax} characters.`;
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
		const payload = {
			name: name.trim(),
			email: email.trim(),
			phone,
			role,
			status,
			state,
			city,
			couponCode,
			discountAmount: Number(discount),
			couponStatus,
			message: message.trim()
		};
		if (password) payload.password = password;
		try {
			await onSubmit(payload);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save agent.");
			setIsSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		noValidate: true,
		className: "space-y-5",
		children: [
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "agent-name",
					children: "Name"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "agent-name",
					value: name,
					onChange: (e) => setName(e.target.value),
					placeholder: "Enter the full name",
					maxLength: LIMITS.nameMax,
					autoComplete: "off",
					disabled: isSaving
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "agent-email",
						children: "Email"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "agent-email",
						type: "email",
						inputMode: "email",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						placeholder: "agent@example.com",
						maxLength: LIMITS.emailMax,
						autoComplete: "off",
						disabled: isSaving
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "agent-phone",
						children: "Contact number"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-9 items-center rounded-md border border-input px-3 text-sm text-muted-foreground",
							children: "+91"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "agent-phone",
							type: "tel",
							inputMode: "numeric",
							value: phone,
							onChange: (e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)),
							placeholder: "10 digit mobile number",
							maxLength: 10,
							autoComplete: "off",
							disabled: isSaving
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
						htmlFor: "agent-password",
						children: [
							"Password",
							" ",
							isEdit && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-normal text-muted-foreground",
								children: "(optional)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "agent-password",
						type: "password",
						value: password,
						onChange: (e) => setPassword(e.target.value),
						placeholder: isEdit ? "Leave blank to keep the current password" : "At least 8 characters",
						maxLength: LIMITS.passwordMax,
						autoComplete: "new-password",
						disabled: isSaving
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: isEdit ? "Only fill this in to set a new password for the partner." : "The partner uses this password to log in."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "agent-role",
						children: "Role"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						id: "agent-role",
						value: role,
						onChange: (e) => setRole(e.target.value),
						disabled: isSaving,
						className: selectClass,
						children: ROLE_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							className: "text-copy-600",
							value: option.value,
							children: option.label
						}, option.value))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "agent-status",
						children: "Status"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						id: "agent-status",
						value: status,
						onChange: (e) => setStatus(e.target.value),
						disabled: isSaving,
						className: selectClass,
						children: STATUS_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							className: "text-copy-600",
							value: option.value,
							children: option.label
						}, option.value))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "agent-state",
						children: "State"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						id: "agent-state",
						value: state,
						onChange: (e) => handleStateChange(e.target.value),
						disabled: isSaving,
						className: selectClass,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select state"
						}), INDIA_STATES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							className: "text-copy-600",
							value: item,
							children: item
						}, item))]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "agent-city",
						children: "City"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						id: "agent-city",
						value: city,
						onChange: (e) => setCity(e.target.value),
						disabled: isSaving || !state,
						className: selectClass,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: state ? "Select city" : "Select a state first"
						}), cities.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							className: "text-copy-600",
							value: item,
							children: item
						}, item))]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5 rounded-lg border p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Partner coupon"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Drivers enter this code at checkout. The code is generated from the agent's name, but you can type your own."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "coupon-code",
								children: "Coupon code"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "coupon-code",
									value: couponCode,
									onChange: (e) => handleCodeChange(e.target.value),
									placeholder: "Type the name to generate a code",
									maxLength: COUPON_CODE_MAX,
									autoComplete: "off",
									spellCheck: false,
									className: "font-mono uppercase",
									disabled: isSaving
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "outline",
									onClick: handleRegenerate,
									disabled: isSaving,
									title: "Generate a new code from the name",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {}), "Regenerate"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: isCodeCustom ? "Custom code. Click Regenerate to go back to the automatic code." : "Automatic: first 3 letters of the name + 3 digits. You can edit it."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-5 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "coupon-discount",
								children: "Discount (₹)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex h-9 items-center rounded-md border border-input px-3 text-sm text-muted-foreground",
									children: "₹"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "coupon-discount",
									type: "number",
									inputMode: "decimal",
									min: 1,
									max: DISCOUNT_MAX,
									step: "any",
									value: discount,
									onChange: (e) => setDiscount(e.target.value),
									placeholder: "e.g. 100",
									disabled: isSaving
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "coupon-status",
								children: "Coupon status"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "coupon-status",
								value: couponStatus,
								onChange: (e) => setCouponStatus(e.target.value),
								disabled: isSaving,
								className: selectClass,
								children: COUPON_STATUS_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: option.value,
									children: option.label
								}, option.value))
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "agent-message",
						children: "Message"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
						id: "agent-message",
						value: message,
						onChange: (e) => setMessage(e.target.value),
						placeholder: "A little about the agent (experience, area they work in)",
						rows: 4,
						maxLength: LIMITS.messageMax,
						disabled: isSaving
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-right text-xs text-muted-foreground",
						children: [
							message.length,
							"/",
							LIMITS.messageMax
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-3 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					type: "button",
					variant: "outline",
					disabled: isSaving,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: (initialAgent?.role ?? defaultRole) === "off_role_agent" ? "/admin/franchises" : "/admin/agents",
						children: "Cancel"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: isSaving,
					children: isSaving ? "Saving..." : isEdit ? "Update partner" : "Save partner"
				})]
			})
		]
	});
}
//#endregion
export { AgentForm as t };
