import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { t as PrivateRoute } from "./PrivateRoute-Wqoq_IPa.mjs";
import { t as Payments } from "./Payments-C7VnQc-Z.mjs";
import { t as ReviewPrices } from "./ReviewPrices-yZHqOyCE.mjs";
import { t as Reviews } from "./Reviews-BJTtPxeB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/review-desk-BdX6F3S7.js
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
	const [finance, show] = (0, import_react.useState)(access.includes("finance") && !hasReviews);
	const [pricing, set] = (0, import_react.useState)(!hasReviews && access.includes("pricing"));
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
			access.includes("finance") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => show(true),
				children: "Finance"
			}),
			access.includes("finance") && hasReviews && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => {
					show(false);
					set(false);
				},
				children: "Review operations"
			}),
			access.includes("pricing") && access.includes("finance") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => {
					show(false);
					set(true);
				},
				children: "Plans and pricing"
			}),
			!access.includes("finance") && access.includes("pricing") && access.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => set(!pricing),
				children: pricing ? "Review operations" : "Plans and pricing"
			}),
			finance && access.includes("finance") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Payments, {}) : pricing && access.includes("pricing") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewPrices, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Reviews, {})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivateRoute, {
	allowedRoles: ["sub_admin"],
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Desk, {})
});
//#endregion
export { SplitComponent as component };
