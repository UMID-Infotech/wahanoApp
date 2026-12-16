import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-C1kPm0Sp.mjs";
import { t as AgentLayout } from "./AgentLayout-WCBZBjQQ.mjs";
import { t as AgentDashboardContent } from "./AgentDashboardContent-DCDXmeSP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-BTTUPLCa.js
var import_jsx_runtime = require_jsx_runtime();
function OffRoleAgentDashboard() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.OFF_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentDashboardContent, {})
	});
}
//#endregion
export { OffRoleAgentDashboard as component };
