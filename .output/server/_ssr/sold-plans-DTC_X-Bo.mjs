import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-BUnA4EVc.mjs";
import { t as AgentLayout } from "./AgentLayout-VWfB-dwZ.mjs";
import { t as AgentSoldPlansContent } from "./AgentSoldPlansContent-rTz-th5G.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sold-plans-DTC_X-Bo.js
var import_jsx_runtime = require_jsx_runtime();
function OffRoleAgentSoldPlans() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.OFF_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentSoldPlansContent, {})
	});
}
//#endregion
export { OffRoleAgentSoldPlans as component };
