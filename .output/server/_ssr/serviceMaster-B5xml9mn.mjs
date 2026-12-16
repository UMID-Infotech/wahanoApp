import { r as apiRequest } from "./api-oHqTKGFe.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/serviceMaster-B5xml9mn.js
async function getServices(admin = false) {
	return (await apiRequest(admin ? "/api/admin/services" : "/api/services")).services;
}
async function saveService(item) {
	const { _id, builtIn: _builtIn, ...body } = item;
	return (await apiRequest("/api/admin/services" + (_id ? "/" + _id : ""), {
		method: _id ? "PUT" : "POST",
		body
	})).service;
}
function deleteService(id) {
	return apiRequest("/api/admin/services/" + encodeURIComponent(id), { method: "DELETE" });
}
//#endregion
export { getServices as n, saveService as r, deleteService as t };
