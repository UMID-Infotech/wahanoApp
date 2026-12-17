import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-BUnA4EVc.mjs";
import { t as AgentLayout } from "./AgentLayout-Cyf6Yvh0.mjs";
import { t as AgentDashboardContent } from "./AgentDashboardContent-Bk7XWIs9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-iA14NDGi.js
var import_jsx_runtime = require_jsx_runtime();
function OffRoleAgentDashboard() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.OFF_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentDashboardContent, {})
	});
}
//#endregion
export { OffRoleAgentDashboard as component };
