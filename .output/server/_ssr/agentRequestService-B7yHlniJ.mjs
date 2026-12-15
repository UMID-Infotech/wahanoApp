import { n as apiRequest } from "./api-BkJV_GZD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/agentRequestService-B7yHlniJ.js
var getAgentRequests = async () => {
	return (await apiRequest("/api/admin/agent-requests")).enquiries;
};
var updateAgentRequestFollowUp = async (_id, input) => {
	return (await apiRequest(`/api/admin/agent-requests/${_id}/follow-up`, {
		method: "PATCH",
		body: input
	})).enquiry;
};
//#endregion
export { updateAgentRequestFollowUp as n, getAgentRequests as t };
