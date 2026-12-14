import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-nl9h-2vt.mjs";
import { t as AgentAccountsContent } from "./AgentAccountsContent-ayF2hMAV.mjs";
import { t as AgentLayout } from "./AgentLayout-BSq7EmJ-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/accounts-Dsi0G68J.js
var import_jsx_runtime = require_jsx_runtime();
function OffRoleAgentAccounts() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.OFF_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentAccountsContent, {})
	});
}
//#endregion
export { OffRoleAgentAccounts as component };
