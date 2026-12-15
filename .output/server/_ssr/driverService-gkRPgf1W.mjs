import { n as apiRequest } from "./api-BkJV_GZD.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Button } from "./button-B5539ZTX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/driverService-gkRPgf1W.js
var import_jsx_runtime = require_jsx_runtime();
function RenewButton({ plan, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		size: "sm",
		className,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/$slug/apply",
			params: { slug: plan.planSlug },
			children: "Renew"
		})
	});
}
var getMySafarSuraksha = async () => {
	const data = await apiRequest("/api/driver/safar-suraksha");
	return {
		plans: data.plans ?? [],
		activePlan: data.activePlan,
		lastExpiredPlan: data.lastExpiredPlan
	};
};
//#endregion
export { getMySafarSuraksha as n, RenewButton as t };
