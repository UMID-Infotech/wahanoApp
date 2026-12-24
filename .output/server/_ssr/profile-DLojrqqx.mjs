import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useSafarSurakshaText, t as SafarSurakshaLanguageProvider } from "./SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { C as ShieldCheck, Wt as ArrowRight, u as UserRound, wt as CircleQuestionMark } from "../_libs/lucide-react.mjs";
import { n as site_default, t as SafarSurakshaHeader } from "./SafarSurakshaHeader-DOt3YN0l.mjs";
import { t as SafarSurakshaBottomNav } from "./SafarSurakshaBottomNav-Dtcw2nK1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-DLojrqqx.js
var import_jsx_runtime = require_jsx_runtime();
function ProfileRoute() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfilePage, {}) });
}
function ProfilePage() {
	const { getText } = useSafarSurakshaText();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-section text-ink",
		style: { colorScheme: "light" },
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-2xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-8 sm:px-6 sm:pt-14 lg:pb-20",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-[28px] border border-copy-200 bg-paper p-5 shadow-sm sm:p-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-8 w-8" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-6 text-sm font-black uppercase tracking-[0.12em] text-brand-700",
							children: getText({
								hinglish: "My Profile",
								hi: "मेरी प्रोफ़ाइल",
								en: "My Profile"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-2 text-[2rem] font-black leading-[1.1] tracking-[-0.04em] sm:text-4xl",
							children: getText({
								hinglish: "Wahano mein welcome",
								hi: "वाहनो में आपका स्वागत है",
								en: "Welcome to Wahano"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm leading-6 text-copy-600 sm:text-base",
							children: getText({
								hinglish: "Login karne ke liye apna role chunein.",
								hi: "लॉगिन करने के लिए अपनी भूमिका चुनें।",
								en: "Choose how you want to log in."
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 grid gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "/wahano/driver/login",
									className: "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-base font-black text-paper shadow-md shadow-brand-600/15 transition hover:bg-brand-hover",
									children: [getText({
										hinglish: "Driver Login",
										hi: "ड्राइवर लॉगिन",
										en: "Driver Login"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "/wahano/agent/login",
									className: "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-brand-600 bg-paper px-5 text-base font-black text-brand-700 transition hover:bg-brand-50",
									children: [getText({
										hinglish: "Agent Login",
										hi: "एजेंट लॉगिन",
										en: "Agent Login"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "rounded-xl border p-3 text-center font-bold",
									href: "/wahano/franchise/login",
									children: "Franchise Login"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "text-center text-sm underline",
									href: site_default.routes.externalLogin,
									children: "Lawyered · Safar Suraksha"
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-copy-200 bg-paper p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "h-6 w-6 text-brand-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm font-bold text-copy-900",
							children: getText({
								hinglish: "My Protection",
								hi: "मेरी सुरक्षा",
								en: "My Protection"
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-copy-200 bg-paper p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, { className: "h-6 w-6 text-brand-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm font-bold text-copy-900",
							children: getText({
								hinglish: "Help & Support",
								hi: "सहायता",
								en: "Help & Support"
							})
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaBottomNav, {})
		]
	});
}
//#endregion
export { ProfileRoute as component };
