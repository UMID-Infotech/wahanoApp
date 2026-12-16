import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-C1kPm0Sp.mjs";
import { t as AgentLayout } from "./AgentLayout-Cd8YJeNw.mjs";
import { t as AgentSoldPlansContent } from "./AgentSoldPlansContent-C_Dtbhhm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sold-plans-BCoRwrN2.js
var import_jsx_runtime = require_jsx_runtime();
function OffRoleAgentSoldPlans() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.OFF_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentSoldPlansContent, {})
	});
}
//#endregion
export { OffRoleAgentSoldPlans as component };
