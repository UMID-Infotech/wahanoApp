import { r as apiRequest } from "./api-oHqTKGFe.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/serviceMaster-BPqZJcLm.js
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
//#endregion
export { saveService as n, getServices as t };
