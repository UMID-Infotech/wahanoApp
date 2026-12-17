import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-BUnA4EVc.mjs";
import { t as AgentLayout } from "./AgentLayout-CMNWEQTB.mjs";
import { t as EnquiriesContent } from "./EnquiriesContent-CoaxjMdV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/enquiries-BTbi6Tvg.js
var import_jsx_runtime = require_jsx_runtime();
function OnRoleAgentEnquiries() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.ON_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EnquiriesContent, {})
	});
}
//#endregion
export { OnRoleAgentEnquiries as component };
