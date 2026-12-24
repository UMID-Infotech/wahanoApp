import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-BUnA4EVc.mjs";
import { t as AgentLayout } from "./AgentLayout-VWfB-dwZ.mjs";
import { t as EnquiriesContent } from "./EnquiriesContent-Coz30ooz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/enquiries-T-wG9kbx.js
var import_jsx_runtime = require_jsx_runtime();
function OffRoleAgentEnquiries() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.OFF_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EnquiriesContent, {})
	});
}
//#endregion
export { OffRoleAgentEnquiries as component };
