import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-nl9h-2vt.mjs";
import { t as AgentLayout } from "./AgentLayout-BSq7EmJ-.mjs";
import { t as AgentDashboardContent } from "./AgentDashboardContent-BnVMMRVE.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-DTkY03QY.js
var import_jsx_runtime = require_jsx_runtime();
function OnRoleAgentDashboard() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.ON_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentDashboardContent, {})
	});
}
//#endregion
export { OnRoleAgentDashboard as component };
