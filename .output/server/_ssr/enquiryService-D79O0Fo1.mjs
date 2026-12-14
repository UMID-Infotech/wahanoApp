import { n as apiRequest } from "./api-B8NpxVIj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/enquiryService-D79O0Fo1.js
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
var getAdminEnquiries = async () => {
	return (await apiRequest("/api/admin/enquiries")).enquiries;
};
var addAdminFollowUp = async (_id, input) => {
	return (await apiRequest(`/api/admin/enquiries/${encodeURIComponent(_id)}/follow-ups`, {
		method: "POST",
		body: input
	})).enquiry;
};
var getAgentEnquiries = async () => {
	return (await apiRequest("/api/agent/enquiries")).enquiries;
};
var addAgentFollowUp = async (_id, input) => {
	return (await apiRequest(`/api/agent/enquiries/${encodeURIComponent(_id)}/follow-ups`, {
		method: "POST",
		body: input
	})).enquiry;
};
//#endregion
export { addAgentFollowUp as a, submitEnquiry as c, addAdminFollowUp as i, FOLLOW_UP_STATUS_OPTIONS as n, getAdminEnquiries as o, REMARK_MAX as r, getAgentEnquiries as s, ENQUIRY_STATUS_LABELS as t };
