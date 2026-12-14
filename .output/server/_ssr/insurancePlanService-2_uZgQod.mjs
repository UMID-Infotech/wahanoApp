import { n as apiRequest } from "./api-BpruqQzF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/insurancePlanService-2_uZgQod.js
var getInsurancePlans = async () => {
	return (await apiRequest("/api/insurance-plans")).plans;
};
var getInsurancePlanBySlug = async (slug) => {
	return (await apiRequest(`/api/insurance-plans/${encodeURIComponent(slug)}`)).plan;
};
var getAdminInsurancePlans = async () => {
	return (await apiRequest("/api/admin/insurance-plans")).plans;
};
var getAdminInsurancePlanById = async (_id) => {
	return (await apiRequest(`/api/admin/insurance-plans/${encodeURIComponent(_id)}`)).plan;
};
var createInsurancePlan = async (input, cardImage, heroImage) => {
	const formData = new FormData();
	formData.append("data", JSON.stringify(input));
	formData.append("cardImage", cardImage);
	if (heroImage) formData.append("heroImage", heroImage);
	return (await apiRequest("/api/admin/insurance-plans", {
		method: "POST",
		body: formData
	})).plan;
};
var updateInsurancePlan = async (_id, input, cardImage, heroImage) => {
	const formData = new FormData();
	formData.append("data", JSON.stringify(input));
	if (cardImage) formData.append("cardImage", cardImage);
	if (heroImage) formData.append("heroImage", heroImage);
	return (await apiRequest(`/api/admin/insurance-plans/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: formData
	})).plan;
};
var updateInsurancePlanStatus = async (_id, status) => {
	return (await apiRequest(`/api/admin/insurance-plans/${_id}/status`, {
		method: "PATCH",
		body: { status }
	})).plan;
};
var deleteInsurancePlan = async (_id) => {
	await apiRequest(`/api/admin/insurance-plans/${_id}`, { method: "DELETE" });
};
//#endregion
export { getInsurancePlanBySlug as a, updateInsurancePlanStatus as c, getAdminInsurancePlans as i, deleteInsurancePlan as n, getInsurancePlans as o, getAdminInsurancePlanById as r, updateInsurancePlan as s, createInsurancePlan as t };
