import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as addAdminFollowUp, o as getAdminEnquiries } from "./enquiryService-D79O0Fo1.mjs";
import { t as EnquiriesContent } from "./EnquiriesContent-Cb-tcVk3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.enquiries-DfnKzl-i.js
var import_jsx_runtime = require_jsx_runtime();
function AdminEnquiriesPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EnquiriesContent, {
		description: "Leads from the Contact form on the Wahano Safar Suraksha page. Agents and admins can call a lead and save a follow-up; open History to see every call attempt.",
		loadEnquiries: getAdminEnquiries,
		saveFollowUp: addAdminFollowUp,
		showHistory: true,
		showCalledByFilter: true
	});
}
//#endregion
export { AdminEnquiriesPage as component };
