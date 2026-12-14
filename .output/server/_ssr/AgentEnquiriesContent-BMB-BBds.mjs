import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { a as addAgentFollowUp, s as getAgentEnquiries } from "./enquiryService-D79O0Fo1.mjs";
import { t as EnquiriesContent } from "./EnquiriesContent-Cb-tcVk3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AgentEnquiriesContent-BMB-BBds.js
var import_jsx_runtime = require_jsx_runtime();
function AgentEnquiriesContent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EnquiriesContent, {
		description: "Leads from the Contact form on the Wahano Safar Suraksha page. Call a lead, then save the call status and a remark. You see the latest update of each lead.",
		loadEnquiries: getAgentEnquiries,
		saveFollowUp: addAgentFollowUp,
		showHistory: false
	});
}
//#endregion
export { AgentEnquiriesContent as t };
