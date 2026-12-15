import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { G as House, d as UserRoundPlus, u as UserRound, x as ShieldCheck, xt as BookOpen } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SafarSurakshaLanguageProvider-ASNJJIsR.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SafarSurakshaLanguageContext = (0, import_react.createContext)(null);
function useSafarSurakshaLanguage() {
	const context = (0, import_react.useContext)(SafarSurakshaLanguageContext);
	if (!context) throw new Error("useSafarSurakshaLanguage must be used inside SafarSurakshaLanguageProvider");
	return context;
}
function useSafarSurakshaText() {
	const { language } = useSafarSurakshaLanguage();
	const getText = (content) => {
		if (!content) return "";
		const text = content[language] ?? content.hinglish ?? content.en ?? content.hi ?? "";
		if (/^get insured$/i.test(text.trim())) return language === "hi" ? "सुरक्षा लें" : "Buy Plan";
		return text.replace(/\bInsurance Plans(?= section| सेक्शन)/gi, language === "hi" ? "वाहनो सफर सुरक्षा प्लान" : "Wahano Safar Suraksha Plans");
	};
	return {
		language,
		getText
	};
}
var homePaths = ["/", "/wahano-safar-suraksha"];
var agentPath = "/wahano-safar-suraksha/become-agent";
var profilePath = "/wahano-safar-suraksha/profile";
var sectionTargets = [
	{
		tab: "home",
		id: "wahano-safar-suraksha-home"
	},
	{
		tab: "plan",
		id: "wahano-safar-suraksha-plans"
	},
	{
		tab: "learning",
		id: "wahano-safar-suraksha-education"
	}
];
var items = [
	{
		tab: "home",
		icon: House,
		label: {
			hinglish: "Home",
			hi: "होम",
			en: "Home"
		},
		sectionId: "wahano-safar-suraksha-home"
	},
	{
		tab: "learning",
		icon: BookOpen,
		label: {
			hinglish: "Learning",
			hi: "सीखें",
			en: "Learning"
		},
		sectionId: "wahano-safar-suraksha-education"
	},
	{
		tab: "plan",
		icon: ShieldCheck,
		label: {
			hinglish: "Plan",
			hi: "प्लान",
			en: "Plan"
		},
		sectionId: "wahano-safar-suraksha-plans"
	},
	{
		tab: "agent",
		icon: UserRoundPlus,
		label: {
			hinglish: "Agent",
			hi: "एजेंट",
			en: "Agent"
		},
		href: agentPath
	},
	{
		tab: "profile",
		icon: UserRound,
		label: {
			hinglish: "Profile",
			hi: "प्रोफ़ाइल",
			en: "Profile"
		},
		href: profilePath
	}
];
function normalizePath(path) {
	return path.replace(/\/+$/, "") || "/";
}
function SafarSurakshaBottomNav() {
	const { getText } = useSafarSurakshaText();
	const [activeTab, setActiveTab] = (0, import_react.useState)("home");
	const pendingTab = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const currentPath = normalizePath(window.location.pathname);
		if (currentPath === agentPath) {
			setActiveTab("agent");
			return;
		}
		if (currentPath === profilePath) {
			setActiveTab("profile");
			return;
		}
		if (!homePaths.includes(currentPath)) {
			setActiveTab("plan");
			return;
		}
		let frame = 0;
		const updateActiveTab = () => {
			if (pendingTab.current) {
				const target = sectionTargets.find((item) => item.tab === pendingTab.current);
				const targetTop = target ? document.getElementById(target.id)?.getBoundingClientRect().top : void 0;
				if (targetTop !== void 0 && targetTop >= 0 && targetTop <= 160) pendingTab.current = null;
				else return;
			}
			let current = "home";
			for (const target of sectionTargets) {
				const section = document.getElementById(target.id);
				if (section && section.getBoundingClientRect().top <= 160) current = target.tab;
			}
			setActiveTab(current);
		};
		const handleScroll = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(updateActiveTab);
		};
		const cancelPendingTab = () => {
			pendingTab.current = null;
		};
		updateActiveTab();
		window.addEventListener("scroll", handleScroll, { passive: true });
		window.addEventListener("resize", handleScroll);
		window.addEventListener("wheel", cancelPendingTab, { passive: true });
		window.addEventListener("touchstart", cancelPendingTab, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", handleScroll);
			window.removeEventListener("resize", handleScroll);
			window.removeEventListener("wheel", cancelPendingTab);
			window.removeEventListener("touchstart", cancelPendingTab);
		};
	}, []);
	const goToSection = (tab, sectionId) => {
		const section = document.getElementById(sectionId);
		if (!section) {
			window.location.assign(`/#${sectionId}`);
			return;
		}
		pendingTab.current = tab;
		setActiveTab(tab);
		section.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	const renderTabContent = (item) => {
		const active = activeTab === item.tab;
		const Icon = item.icon;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `absolute left-1/2 flex -translate-x-1/2 items-center justify-center transition-all duration-300 ${active ? "-top-4 h-14 w-14 rounded-full border-4 border-white bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-[0_8px_18px_rgba(0,150,100,0.28)]" : "top-1 h-10 w-10 rounded-full text-slate-500"}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
				className: "h-6 w-6",
				strokeWidth: active ? 2.3 : 2
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `absolute inset-x-0 bottom-2 truncate text-center text-xs font-bold transition-colors duration-300 ${active ? "text-emerald-700" : "text-slate-500"}`,
			children: getText(item.label)
		})] });
	};
	const tabClass = "relative block h-[72px] min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "fixed inset-x-0 bottom-0 z-[60] rounded-t-[24px] border-t border-slate-200 bg-white/95 shadow-[0_-8px_28px_rgba(15,23,42,0.08)] backdrop-blur-xl lg:hidden",
		style: { paddingBottom: "env(safe-area-inset-bottom)" },
		"aria-label": "Mobile Wahano Safar Suraksha navigation",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto grid h-[72px] max-w-xl grid-cols-5 gap-0.5 px-2",
			children: items.map((item) => {
				const active = activeTab === item.tab;
				if (item.sectionId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => goToSection(item.tab, item.sectionId),
					className: tabClass,
					"aria-current": active ? "location" : void 0,
					"aria-label": getText(item.label),
					children: renderTabContent(item)
				}, item.tab);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: item.href,
					className: tabClass,
					"aria-current": active ? "page" : void 0,
					"aria-label": getText(item.label),
					children: renderTabContent(item)
				}, item.tab);
			})
		})
	});
}
var languages_default = {
	defaultLanguage: "hinglish",
	storageKey: "wahano-safar-suraksha-language",
	languages: [
		{
			"code": "hinglish",
			"label": "Hinglish",
			"nativeLabel": "Hinglish",
			"shortLabel": "HIN"
		},
		{
			"code": "hi",
			"label": "Hindi",
			"nativeLabel": "हिन्दी",
			"shortLabel": "HI"
		},
		{
			"code": "en",
			"label": "English",
			"nativeLabel": "English",
			"shortLabel": "EN"
		}
	]
};
function isValidLanguage(value) {
	return languages_default.languages.some((language) => language.code === value);
}
function SafarSurakshaLanguageProvider({ children }) {
	const defaultLanguage = languages_default.defaultLanguage;
	const [language, setLanguageState] = (0, import_react.useState)(defaultLanguage);
	(0, import_react.useEffect)(() => {
		try {
			const savedLanguage = localStorage.getItem(languages_default.storageKey) ?? localStorage.getItem("wahano-insurance-language");
			if (isValidLanguage(savedLanguage)) setLanguageState(savedLanguage);
		} catch {}
	}, []);
	const setLanguage = (newLanguage) => {
		setLanguageState(newLanguage);
		try {
			localStorage.setItem(languages_default.storageKey, newLanguage);
		} catch {}
	};
	const value = (0, import_react.useMemo)(() => ({
		language,
		setLanguage
	}), [language]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SafarSurakshaLanguageContext.Provider, {
		value,
		children
	});
}
//#endregion
export { useSafarSurakshaText as a, useSafarSurakshaLanguage as i, SafarSurakshaLanguageProvider as n, languages_default as r, SafarSurakshaBottomNav as t };
