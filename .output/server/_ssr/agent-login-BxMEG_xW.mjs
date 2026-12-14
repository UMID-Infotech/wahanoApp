import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { _ as Navigate, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { $ as Eye, L as LogIn, et as EyeOff, lt as CircleAlert, x as ShieldCheck } from "../_libs/lucide-react.mjs";
import { a as useSafarSurakshaText, n as SafarSurakshaLanguageProvider, t as SafarSurakshaBottomNav } from "./SafarSurakshaLanguageProvider-3C9LP2TB.mjs";
import { t as SafarSurakshaHeader } from "./SafarSurakshaHeader-B2ikjEYh.mjs";
import { n as ROLE_HOME, t as ROLES } from "./auth-nl9h-2vt.mjs";
import { n as useAuth } from "./AuthContext-BnoWCsAA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/agent-login-BxMEG_xW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AgentLoginRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLoginPage, {}) });
}
function AgentLoginPage() {
	const { getText } = useSafarSurakshaText();
	const { user, loginWithMobile } = useAuth();
	const navigate = useNavigate();
	const [mobile, setMobile] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [showPassword, setShowPassword] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(false);
	if (user && user.role !== ROLES.ADMIN) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to: ROLE_HOME[user.role],
		replace: true
	});
	const isAdminSession = user?.role === ROLES.ADMIN;
	const handleSubmit = async (event) => {
		event.preventDefault();
		setError("");
		if (!/^[6-9]\d{9}$/.test(mobile)) {
			setError(getText({
				hinglish: "Kripya sahi 10 digit ka mobile number daalein.",
				hi: "कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।",
				en: "Please enter a valid 10-digit mobile number."
			}));
			return;
		}
		setIsLoading(true);
		try {
			const loggedInUser = await loginWithMobile(mobile, password);
			await navigate({
				to: ROLE_HOME[loggedInUser.role],
				replace: true
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Unable to login.");
		} finally {
			setIsLoading(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-[#f8fbf9] text-slate-950",
		style: { colorScheme: "light" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "mx-auto max-w-md px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-8 sm:px-6 sm:pt-14 lg:pb-20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-7 w-7" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-5 text-sm font-black uppercase tracking-[0.12em] text-emerald-700",
							children: getText({
								hinglish: "Agent / Driver Login",
								hi: "एजेंट / ड्राइवर लॉगिन",
								en: "Agent / Driver Login"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-2 text-[1.75rem] font-black leading-[1.15] tracking-[-0.03em] sm:text-3xl",
							children: getText({
								hinglish: "Apne account mein login karein",
								hi: "अपने अकाउंट में लॉगिन करें",
								en: "Sign in to your account"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-6 text-slate-600",
							children: getText({
								hinglish: "Apna registered mobile number aur password daalein.",
								hi: "अपना रजिस्टर्ड मोबाइल नंबर और पासवर्ड दर्ज करें।",
								en: "Enter your registered mobile number and password."
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSubmit,
							className: "mt-6 space-y-5",
							noValidate: true,
							children: [
								isAdminSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800",
									children: getText({
										hinglish: "Aap abhi Admin ke roop mein logged in hain. Agent / Driver login karne par admin session replace ho jayega.",
										hi: "आप अभी एडमिन के रूप में लॉगिन हैं। एजेंट / ड्राइवर लॉगिन करने पर एडमिन सेशन बदल जाएगा।",
										en: "You are currently signed in as Admin. Logging in as an agent / driver will replace the admin session."
									})
								}),
								error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									role: "alert",
									className: "flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "mt-0.5 h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: error })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "mobile",
										className: "text-sm font-bold text-slate-800",
										children: getText({
											hinglish: "Mobile Number",
											hi: "मोबाइल नंबर",
											en: "Mobile Number"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex h-12 items-center overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-600/20",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "flex h-full items-center border-r border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-600",
											children: "+91"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "mobile",
											type: "tel",
											inputMode: "numeric",
											autoComplete: "tel-national",
											maxLength: 10,
											value: mobile,
											onChange: (e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10)),
											placeholder: "9876543210",
											required: true,
											disabled: isLoading,
											className: "h-full min-w-0 flex-1 bg-transparent px-3 text-base text-slate-950 outline-none placeholder:text-slate-400 disabled:opacity-60"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "password",
										className: "text-sm font-bold text-slate-800",
										children: getText({
											hinglish: "Password",
											hi: "पासवर्ड",
											en: "Password"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "password",
											type: showPassword ? "text" : "password",
											value: password,
											onChange: (e) => setPassword(e.target.value),
											placeholder: getText({
												hinglish: "Apna password daalein",
												hi: "अपना पासवर्ड दर्ज करें",
												en: "Enter your password"
											}),
											autoComplete: "current-password",
											required: true,
											disabled: isLoading,
											className: "h-12 w-full rounded-xl border border-slate-300 bg-white px-3 pr-12 text-base text-slate-950 outline-none placeholder:text-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setShowPassword((current) => !current),
											className: "absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 transition hover:text-emerald-700",
											"aria-label": showPassword ? "Hide password" : "Show password",
											children: showPassword ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-5 w-5" })
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "submit",
									disabled: isLoading,
									className: "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-base font-black text-white shadow-md shadow-emerald-600/15 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "h-5 w-5" }), isLoading ? getText({
										hinglish: "Login ho raha hai...",
										hi: "लॉगिन हो रहा है...",
										en: "Signing in..."
									}) : getText({
										hinglish: "Login",
										hi: "लॉगिन",
										en: "Login"
									})]
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaBottomNav, {})
		]
	});
}
//#endregion
export { AgentLoginRoute as component };
