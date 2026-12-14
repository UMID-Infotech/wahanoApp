import { n as apiRequest } from "./api-BpruqQzF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/agentService-DKvW3TG_.js
var registerAgent = async (input) => {
	await apiRequest("/api/agents/register", {
		method: "POST",
		body: input
	});
};
var getAgents = async () => {
	return (await apiRequest("/api/admin/agents")).agents;
};
var createAgent = async (input) => {
	return (await apiRequest("/api/admin/agents", {
		method: "POST",
		body: input
	})).agent;
};
var getAgentById = async (_id) => {
	return (await apiRequest(`/api/admin/agents/${encodeURIComponent(_id)}`)).agent;
};
var updateAgent = async (_id, input) => {
	return (await apiRequest(`/api/admin/agents/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: input
	})).agent;
};
var updateAgentStatus = async (_id, status) => {
	return (await apiRequest(`/api/admin/agents/${_id}/status`, {
		method: "PATCH",
		body: { status }
	})).agent;
};
//#endregion
export { updateAgent as a, registerAgent as i, getAgentById as n, updateAgentStatus as o, getAgents as r, createAgent as t };
