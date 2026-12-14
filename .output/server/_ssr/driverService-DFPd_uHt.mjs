import { n as apiRequest } from "./api-B8NpxVIj.mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/driverService-DFPd_uHt.js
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
var getMyInsurance = async () => {
	const data = await apiRequest("/api/driver/insurance");
	return {
		plans: data.plans ?? [],
		activePlan: data.activePlan,
		lastExpiredPlan: data.lastExpiredPlan
	};
};
//#endregion
export { getMyInsurance as n, RenewButton as t };
