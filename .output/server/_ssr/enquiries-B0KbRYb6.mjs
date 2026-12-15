import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as ROLES } from "./auth-Dj8-dzaH.mjs";
import { t as AgentLayout } from "./AgentLayout-bGt8y_yd.mjs";
import { t as AgentEnquiriesContent } from "./AgentEnquiriesContent-WWRfmOO_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/enquiries-B0KbRYb6.js
var import_jsx_runtime = require_jsx_runtime();
function OnRoleAgentEnquiries() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentLayout, {
		role: ROLES.ON_ROLE_AGENT,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgentEnquiriesContent, {})
	});
}
//#endregion
export { OnRoleAgentEnquiries as component };
