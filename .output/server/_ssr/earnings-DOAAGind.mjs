import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-BUnA4EVc.mjs";
import { t as AgentLayout } from "./AgentLayout-CMNWEQTB.mjs";
import { t as AgentEarningsContent } from "./AgentEarningsContent-C24qy_k0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/earnings-DOAAGind.js
var import_jsx_runtime = require_jsx_runtime();
function OnRoleAgentEarnings() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.ON_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentEarningsContent, {})
	});
}
//#endregion
export { OnRoleAgentEarnings as component };
