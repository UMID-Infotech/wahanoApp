import { n as apiRequest } from "./api-B8NpxVIj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/educationService-DKlA4hsu.js
var getEducationVideos = async () => {
	return (await apiRequest("/api/education")).videos;
};
var getAdminEducationVideos = async () => {
	return (await apiRequest("/api/admin/education")).videos;
};
var getAdminEducationVideoById = async (_id) => {
	return (await apiRequest(`/api/admin/education/${encodeURIComponent(_id)}`)).video;
};
var createEducationVideo = async (input, thumbnail) => {
	const formData = new FormData();
	formData.append("data", JSON.stringify(input));
	formData.append("thumbnail", thumbnail);
	return (await apiRequest("/api/admin/education", {
		method: "POST",
		body: formData
	})).video;
};
var updateEducationVideo = async (_id, input, thumbnail) => {
	const formData = new FormData();
	formData.append("data", JSON.stringify(input));
	if (thumbnail) formData.append("thumbnail", thumbnail);
	return (await apiRequest(`/api/admin/education/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: formData
	})).video;
};
var deleteEducationVideo = async (_id) => {
	await apiRequest(`/api/admin/education/${_id}`, { method: "DELETE" });
};
//#endregion
export { getEducationVideos as a, getAdminEducationVideos as i, deleteEducationVideo as n, updateEducationVideo as o, getAdminEducationVideoById as r, createEducationVideo as t };
