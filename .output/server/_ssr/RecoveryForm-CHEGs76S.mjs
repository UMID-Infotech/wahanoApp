import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { ft as Eye, pt as EyeOff } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-akYOgVWB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/RecoveryForm-CHEGs76S.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PasswordField({ id, label }) {
	const [visible, toggle] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
			htmlFor: id,
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
				id,
				name: id,
				required: true,
				autoComplete: "new-password",
				minLength: 8,
				type: visible ? "text" : "password",
				className: "pr-12"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "ghost",
				size: "icon",
				className: "absolute inset-y-0 right-0 h-full",
				"aria-label": (visible ? "Hide " : "Show ") + label,
				onClick: () => toggle(!visible),
				children: visible ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {})
			})]
		})]
	});
}
function RecoveryForm({ mode, portal = "admin" }) {
	const reset = mode === "reset";
	const [token, setToken] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!reset) return;
		const value = window.location.hash.slice(1);
		setToken((previous) => previous ?? (/^[a-f0-9]{64}$/.test(value) ? value : ""));
		if (value) window.history.replaceState(window.history.state, "", window.location.pathname);
	}, [reset]);
	async function submit(event) {
		event.preventDefault();
		if (busy) return;
		const data = new FormData(event.currentTarget);
		const password = String(data.get("password") ?? "");
		const confirmPassword = data.get("confirmPassword");
		if (reset && password !== confirmPassword) return setError("Passwords do not match.");
		if (reset && (password.trim().length < 8 || new TextEncoder().encode(password).length > 72)) return setError("Use at least 8 characters and at most 72 bytes.");
		setBusy(true);
		setError("");
		try {
			const response = await apiRequest("/api/auth/" + mode + "-password", {
				method: "POST",
				body: reset ? {
					token,
					password,
					confirmPassword
				} : {
					email: data.get("email"),
					portal
				}
			});
			setNotice(response.message);
			setToken(null);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Please try again later.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-background px-4 text-foreground",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
			className: "w-full max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardDescription, { children: ["WAHANO · ", portal] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
					className: "text-xl",
					children: reset ? "Reset Password" : "Forgot Password?"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
				className: "space-y-5",
				children: [notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: notice
				}) : reset && !token ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					children: token === null ? "Opening link…" : "This link is invalid. Request a new link below."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "space-y-5",
					children: [
						reset ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "Use at least 8 characters, up to 72 bytes."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordField, {
								id: "password",
								label: "New Password"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordField, {
								id: "confirmPassword",
								label: "Confirm New Password"
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "email",
								children: "Registered Email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "email",
								name: "email",
								type: "email",
								autoComplete: "email",
								required: true,
								maxLength: 254,
								placeholder: "you@example.com"
							})]
						}),
						error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-sm text-destructive",
							children: error
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							disabled: busy,
							className: "w-full",
							children: busy ? "Please wait…" : reset ? "Reset Password" : "Send Reset Link"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-center gap-4 text-sm text-primary",
					children: [reset && !notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/wahano/" + portal + "/forgot-password",
						children: "Request a new link"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/wahano/" + portal + "/login",
						children: "Back to Login"
					})]
				})]
			})]
		})
	});
}
//#endregion
export { RecoveryForm as t };
