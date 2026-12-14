import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-Dkn3dxVW.mjs";
import { l as PrivateRoute } from "./separator-E2OyjtF-.mjs";
import { t as AgentLayout } from "./AgentLayout-DkbMoAPl.mjs";
import { t as AgentDashboardContent } from "./AgentDashboardContent-BW89gzjU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/off-role-agent.dashboard-Col0dSzc.js
var import_jsx_runtime = require_jsx_runtime();
function OffRoleAgentDashboard() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivateRoute, {
		allowedRoles: [ROLES.OFF_ROLE_AGENT],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentDashboardContent, {}) })
	});
}
//#endregion
export { OffRoleAgentDashboard as component };
