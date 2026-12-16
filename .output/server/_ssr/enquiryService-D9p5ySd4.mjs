import { n as apiRequest } from "./api-BkJV_GZD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/enquiryService-D9p5ySd4.js
var FOLLOW_UP_STATUS_OPTIONS = [
	{
		value: "connected",
		label: "Connected"
	},
	{
		value: "not_connected",
		label: "Not connected"
	},
	{
		value: "busy",
		label: "Busy"
	},
	{
		value: "switched_off",
		label: "Switched off"
	},
	{
		value: "call_back_later",
		label: "Call back later"
	},
	{
		value: "wrong_number",
		label: "Wrong number"
	},
	{
		value: "not_interested",
		label: "Not interested"
	}
];
var ENQUIRY_STATUS_LABELS = {
	new: "New",
	connected: "Connected",
	not_connected: "Not connected",
	busy: "Busy",
	switched_off: "Switched off",
	call_back_later: "Call back later",
	wrong_number: "Wrong number",
	not_interested: "Not interested"
};
var REMARK_MAX = 1e3;
var submitEnquiry = async (input) => {
	await apiRequest("/api/enquiries", {
		method: "POST",
		body: input
	});
};
var path = (admin) => admin ? "/api/admin/enquiries" : "/api/agent/enquiries";
var listEnquiries = (admin) => apiRequest(path(admin));
var updateEnquiry = (admin, id, body) => apiRequest(path(admin) + "/" + encodeURIComponent(id) + "/follow-ups", {
	method: "POST",
	body
});
var assignEnquiries = (ids, franchiseId) => apiRequest("/api/admin/enquiries/assignment", {
	method: "PATCH",
	body: {
		ids,
		franchiseId
	}
});
var getAdminEnquiries = async () => (await listEnquiries(true)).enquiries;
//#endregion
export { getAdminEnquiries as a, updateEnquiry as c, assignEnquiries as i, FOLLOW_UP_STATUS_OPTIONS as n, listEnquiries as o, REMARK_MAX as r, submitEnquiry as s, ENQUIRY_STATUS_LABELS as t };
