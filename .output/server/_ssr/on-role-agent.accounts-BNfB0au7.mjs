import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-Dkn3dxVW.mjs";
import { l as PrivateRoute } from "./separator-CDAl4OJN.mjs";
import { t as AgentAccountsContent } from "./AgentAccountsContent-Df2T_ZAq.mjs";
import { t as AgentLayout } from "./AgentLayout-QNl1Z3ZS.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/on-role-agent.accounts-BNfB0au7.js
var import_jsx_runtime = require_jsx_runtime();
function OnRoleAgentAccounts() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrivateRoute, {
		allowedRoles: [ROLES.ON_ROLE_AGENT],
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentAccountsContent, {}) })
	});
}
//#endregion
export { OnRoleAgentAccounts as component };
