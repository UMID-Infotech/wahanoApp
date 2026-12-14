import { n as apiRequest } from "./api-B8NpxVIj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/insuranceFaqService-Be4fggmD.js
var getInsuranceFaqs = async () => {
	return (await apiRequest("/api/insurance-faqs")).faqs;
};
var getAdminInsuranceFaqs = async () => {
	return (await apiRequest("/api/admin/insurance-faqs")).faqs;
};
var getAdminInsuranceFaqById = async (_id) => {
	return (await apiRequest(`/api/admin/insurance-faqs/${encodeURIComponent(_id)}`)).faq;
};
var createInsuranceFaq = async (input) => {
	return (await apiRequest("/api/admin/insurance-faqs", {
		method: "POST",
		body: input
	})).faq;
};
var updateInsuranceFaq = async (_id, input) => {
	return (await apiRequest(`/api/admin/insurance-faqs/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: input
	})).faq;
};
var deleteInsuranceFaq = async (_id) => {
	await apiRequest(`/api/admin/insurance-faqs/${encodeURIComponent(_id)}`, { method: "DELETE" });
};
//#endregion
export { getInsuranceFaqs as a, getAdminInsuranceFaqs as i, deleteInsuranceFaq as n, updateInsuranceFaq as o, getAdminInsuranceFaqById as r, createInsuranceFaq as t };
