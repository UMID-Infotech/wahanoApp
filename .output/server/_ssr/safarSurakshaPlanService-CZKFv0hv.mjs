import { n as apiRequest } from "./api-BFqYj-Al.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/safarSurakshaPlanService-CZKFv0hv.js
var getSafarSurakshaPlans = async () => {
	return (await apiRequest("/api/safar-suraksha/plans")).plans;
};
var getSafarSurakshaPlanBySlug = async (slug) => {
	return (await apiRequest(`/api/safar-suraksha/plans/${encodeURIComponent(slug)}`)).plan;
};
var getAdminSafarSurakshaPlans = async () => {
	return (await apiRequest("/api/admin/safar-suraksha/plans")).plans;
};
var getAdminSafarSurakshaPlanById = async (_id) => {
	return (await apiRequest(`/api/admin/safar-suraksha/plans/${encodeURIComponent(_id)}`)).plan;
};
var createSafarSurakshaPlan = async (input, cardImage, heroImage) => {
	const formData = new FormData();
	formData.append("data", JSON.stringify(input));
	formData.append("cardImage", cardImage);
	if (heroImage) formData.append("heroImage", heroImage);
	return (await apiRequest("/api/admin/safar-suraksha/plans", {
		method: "POST",
		body: formData
	})).plan;
};
var updateSafarSurakshaPlan = async (_id, input, cardImage, heroImage) => {
	const formData = new FormData();
	formData.append("data", JSON.stringify(input));
	if (cardImage) formData.append("cardImage", cardImage);
	if (heroImage) formData.append("heroImage", heroImage);
	return (await apiRequest(`/api/admin/safar-suraksha/plans/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: formData
	})).plan;
};
var updateSafarSurakshaPlanStatus = async (_id, status) => {
	return (await apiRequest(`/api/admin/safar-suraksha/plans/${_id}/status`, {
		method: "PATCH",
		body: { status }
	})).plan;
};
var deleteSafarSurakshaPlan = async (_id) => {
	await apiRequest(`/api/admin/safar-suraksha/plans/${_id}`, { method: "DELETE" });
};
//#endregion
export { getSafarSurakshaPlanBySlug as a, updateSafarSurakshaPlanStatus as c, getAdminSafarSurakshaPlans as i, deleteSafarSurakshaPlan as n, getSafarSurakshaPlans as o, getAdminSafarSurakshaPlanById as r, updateSafarSurakshaPlan as s, createSafarSurakshaPlan as t };
