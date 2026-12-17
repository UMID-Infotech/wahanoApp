import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useSafarSurakshaText } from "./SafarSurakshaLanguageProvider-mCBvsV-w.mjs";
import { Bt as BookOpen, C as ShieldCheck, d as UserRoundPlus, it as House, u as UserRound } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SafarSurakshaBottomNav-DcIkNgQk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
			className: `absolute left-1/2 flex -translate-x-1/2 items-center justify-center transition-all duration-300 ${active ? "-top-4 h-14 w-14 rounded-full border-4 border-paper bg-gradient-to-br from-brand-500 to-brand-700 text-paper shadow-nav-active" : "top-1 h-10 w-10 rounded-full text-copy-500"}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
				className: "h-6 w-6",
				strokeWidth: active ? 2.3 : 2
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `absolute inset-x-0 bottom-2 truncate text-center text-xs font-bold transition-colors duration-300 ${active ? "text-brand-700" : "text-copy-500"}`,
			children: getText(item.label)
		})] });
	};
	const tabClass = "relative block h-[72px] min-w-0 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "fixed inset-x-0 bottom-0 z-[60] rounded-t-[24px] border-t border-copy-200 bg-paper/95 shadow-nav-bar backdrop-blur-xl lg:hidden",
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
//#endregion
export { SafarSurakshaBottomNav as t };
