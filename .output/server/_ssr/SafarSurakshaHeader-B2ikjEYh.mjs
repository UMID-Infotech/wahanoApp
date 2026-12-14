import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { B as Languages, ft as ChevronDown, pt as Check } from "../_libs/lucide-react.mjs";
import { a as useSafarSurakshaText, i as useSafarSurakshaLanguage, r as languages_default } from "./SafarSurakshaLanguageProvider-3C9LP2TB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SafarSurakshaHeader-B2ikjEYh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var header_default = {
	navigation: [
		{
			"key": "home",
			"sectionId": "wahano-safar-suraksha-home",
			"label": {
				"hinglish": "Home",
				"hi": "होम",
				"en": "Home"
			}
		},
		{
			"key": "about",
			"sectionId": "wahano-safar-suraksha-about",
			"label": {
				"hinglish": "About",
				"hi": "हमारे बारे में",
				"en": "About"
			}
		},
		{
			"key": "safar-suraksha",
			"sectionId": "wahano-safar-suraksha-plans",
			"label": {
				"hinglish": "Sarathi",
				"hi": "सारथी",
				"en": "Sarathi"
			}
		},
		{
			"key": "contact",
			"sectionId": "callback-request",
			"label": {
				"hinglish": "Contact",
				"hi": "संपर्क",
				"en": "Contact"
			}
		}
	],
	login: { "label": {
		"hinglish": "Login",
		"hi": "लॉगिन",
		"en": "Login"
	} },
	primaryCta: { "label": {
		"hinglish": "Abhi Kharide",
		"hi": "अभी खरीदें",
		"en": "Purchase"
	} },
	languageDropdown: { "title": {
		"hinglish": "Language Select Karein",
		"hi": "भाषा चुनें",
		"en": "Select Language"
	} }
};
var site_default = {
	brand: {
		"name": "WAHANO",
		"moduleName": {
			"hinglish": "Driver Protection",
			"hi": "ड्राइवर सुरक्षा",
			"en": "Driver Protection"
		}
	},
	routes: {
		"safarSurakshaHome": "/",
		"login": "/wahano-safar-suraksha/login",
		"externalLogin": "https://staging-dashboard.lots247.in/login/wahano",
		"agentLogin": "/wahano-safar-suraksha/agent-login",
		"defaultPlan": "/orzulife-family-shield",
		"defaultPurchase": "/orzulife-family-shield/apply"
	},
	support: {
		"phone": "+91-9403891081",
		"whatsapp": "+91-9403891081",
		"email": "support@wahano.in"
	},
	contact: {
		"businessName": "WAHANO",
		"address": "6/121 ,Pratap Ganj ,Behat Road , Saharanpur-247001"
	}
};
function LanguageSwitcher() {
	const { language, setLanguage } = useSafarSurakshaLanguage();
	const { getText } = useSafarSurakshaText();
	const [open, setOpen] = (0, import_react.useState)(false);
	const wrapperRef = (0, import_react.useRef)(null);
	const selectedLanguage = languages_default.languages.find((item) => item.code === language);
	(0, import_react.useEffect)(() => {
		const handleOutsideClick = (event) => {
			if (wrapperRef.current && !wrapperRef.current.contains(event.target)) setOpen(false);
		};
		document.addEventListener("mousedown", handleOutsideClick);
		return () => {
			document.removeEventListener("mousedown", handleOutsideClick);
		};
	}, []);
	const selectLanguage = (code) => {
		setLanguage(code);
		setOpen(false);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: wrapperRef,
		className: "relative",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setOpen((current) => !current),
			className: "inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50",
			"aria-haspopup": "listbox",
			"aria-expanded": open,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Languages, { className: "h-4 w-4 text-emerald-600" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hidden sm:inline",
					children: selectedLanguage?.nativeLabel
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `h-4 w-4 transition-transform ${open ? "rotate-180" : ""}` })
			]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "absolute right-0 top-[calc(100%+8px)] z-[100] w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-3 py-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[10px] font-black uppercase tracking-[0.16em] text-slate-400",
					children: getText(header_default.languageDropdown.title)
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-1",
				children: languages_default.languages.map((option) => {
					const active = option.code === language;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => selectLanguage(option.code),
						className: `
                      flex w-full
                      items-center
                      justify-between
                      rounded-xl
                      px-3 py-2.5
                      text-left
                      transition
                      ${active ? "bg-emerald-50 text-emerald-700" : "text-slate-700 hover:bg-slate-50"}
                    `,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-bold",
							children: option.nativeLabel
						}), option.nativeLabel !== option.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-0.5 text-[10px] text-slate-400",
							children: option.label
						})] }), active && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4 text-emerald-600" })]
					}, option.code);
				})
			})]
		})]
	});
}
function SafarSurakshaHeader() {
	const { getText } = useSafarSurakshaText();
	const scrollToSection = (sectionId) => {
		document.getElementById(sectionId)?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "flex min-w-0 shrink-0 items-center",
					"aria-label": "Wahano Driver Protection - home",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/images/wahano-logo.jpeg",
						alt: "Wahano Driver Protection",
						width: 600,
						height: 196,
						className: "h-9 w-auto object-contain sm:h-10 lg:h-12"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "hidden items-center gap-4 lg:flex xl:gap-7",
					"aria-label": "Wahano Safar Suraksha navigation",
					children: [
						header_default.navigation.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => scrollToSection(item.sectionId),
							className: "whitespace-nowrap text-sm font-semibold text-slate-600 transition hover:text-emerald-600",
							children: getText(item.label)
						}, item.key)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: site_default.routes.externalLogin,
							className: "whitespace-nowrap text-sm font-semibold text-slate-700 transition hover:text-emerald-600",
							children: getText(header_default.login.label)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex shrink-0 items-center lg:hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanguageSwitcher, {})
				})
			]
		})
	});
}
//#endregion
export { site_default as n, SafarSurakshaHeader as t };
