import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-BUnA4EVc.mjs";
import { t as AgentAccountsContent } from "./AgentAccountsContent-DPOf74x6.mjs";
import { t as AgentLayout } from "./AgentLayout-DthL-H0q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/accounts-1R-kdWsS.js
var import_jsx_runtime = require_jsx_runtime();
function OnRoleAgentAccounts() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.ON_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentAccountsContent, {})
	});
}
//#endregion
export { OnRoleAgentAccounts as component };
