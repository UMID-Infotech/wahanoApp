import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as PrivateRoute } from "./PrivateRoute-Wqoq_IPa.mjs";
import { t as Complaints } from "./Complaints-D0RKwV5D.mjs";
import { t as Business } from "./Business-4mtYsLRI.mjs";
import { t as Payments } from "./Payments-7qjQ9OW2.mjs";
import { t as ReviewPrices } from "./ReviewPrices-IErL5-Fp.mjs";
import { t as Reviews } from "./Reviews-CyPutGr1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/review-desk-Ctqj4Mv7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Desk() {
	const { user, logout } = useAuth();
	const cache = useQueryClient();
	const access = user?.reviewPermissions ?? [];
	const hasReviews = access.some((k) => [
		"reviews",
		"subscriptions",
		"rides",
		"trials"
	].includes(k));
	const tabs = [
		...access.includes("dashboard") ? ["Dashboard"] : [],
		...hasReviews ? ["Review operations"] : [],
		...access.includes("pricing") ? ["Plans and pricing"] : [],
		...access.includes("finance") ? ["Finance"] : [],
		...access.includes("complaints") ? ["Complaints"] : []
	];
	const [selected, select] = (0, import_react.useState)("");
	const tab = tabs.includes(selected) ? selected : tabs[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl space-y-6 p-4 sm:p-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-4 rounded-xl bg-brand-800 p-5 text-primary-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-bold",
					children: "Wahano · Staff desk"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [user?.name, " · Sub-Admin"] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "secondary",
					onClick: async () => {
						await logout();
						cache.clear();
					},
					children: "Sign out"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "flex flex-wrap gap-2",
				children: tabs.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: t === tab ? "default" : "outline",
					onClick: () => select(t),
					children: t
				}, t))
			}),
			tab === "Dashboard" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Business, {}) : tab === "Complaints" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Complaints, {}) : tab === "Finance" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Payments, {}) : tab === "Plans and pricing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewPrices, {}) : tab ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reviews, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No sections assigned." })
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivateRoute, {
	allowedRoles: ["sub_admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, {})
});
//#endregion
export { SplitComponent as component };
