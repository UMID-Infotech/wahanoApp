import { n as apiRequest } from "./api-BpruqQzF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/safarSurakshaFaqService-B5M0W3nY.js
var getSafarSurakshaFaqs = async () => {
	return (await apiRequest("/api/safar-suraksha/faqs")).faqs;
};
var getAdminSafarSurakshaFaqs = async () => {
	return (await apiRequest("/api/admin/safar-suraksha/faqs")).faqs;
};
var getAdminSafarSurakshaFaqById = async (_id) => {
	return (await apiRequest(`/api/admin/safar-suraksha/faqs/${encodeURIComponent(_id)}`)).faq;
};
var createSafarSurakshaFaq = async (input) => {
	return (await apiRequest("/api/admin/safar-suraksha/faqs", {
		method: "POST",
		body: input
	})).faq;
};
var updateSafarSurakshaFaq = async (_id, input) => {
	return (await apiRequest(`/api/admin/safar-suraksha/faqs/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: input
	})).faq;
};
var deleteSafarSurakshaFaq = async (_id) => {
	await apiRequest(`/api/admin/safar-suraksha/faqs/${encodeURIComponent(_id)}`, { method: "DELETE" });
};
//#endregion
export { getSafarSurakshaFaqs as a, getAdminSafarSurakshaFaqs as i, deleteSafarSurakshaFaq as n, updateSafarSurakshaFaq as o, getAdminSafarSurakshaFaqById as r, createSafarSurakshaFaq as t };
