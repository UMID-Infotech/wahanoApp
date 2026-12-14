import { n as apiRequest } from "./api-BFqYj-Al.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/faqService-zBJBmrrO.js
var getFaqs = async (service) => {
	return (await apiRequest(service ? "/api/faqs?service=" + encodeURIComponent(service) : "/api/faqs?localized=true")).faqs;
};
var getAdminFaqs = async () => {
	return (await apiRequest("/api/admin/faqs")).faqs;
};
var getAdminFaqById = async (_id) => {
	return (await apiRequest(`/api/admin/faqs/${encodeURIComponent(_id)}`)).faq;
};
var createFaq = async (input) => {
	return (await apiRequest("/api/admin/faqs", {
		method: "POST",
		body: input
	})).faq;
};
var updateFaq = async (_id, input) => {
	return (await apiRequest(`/api/admin/faqs/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: input
	})).faq;
};
var deleteFaq = async (_id) => {
	await apiRequest(`/api/admin/faqs/${encodeURIComponent(_id)}`, { method: "DELETE" });
};
//#endregion
export { getFaqs as a, getAdminFaqs as i, deleteFaq as n, updateFaq as o, getAdminFaqById as r, createFaq as t };
