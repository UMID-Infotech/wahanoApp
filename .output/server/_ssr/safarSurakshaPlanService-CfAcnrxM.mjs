import { r as apiRequest } from "./api-C1mvH5KA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/safarSurakshaPlanService-CfAcnrxM.js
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
async function planBody(path, method, input, cardImage, heroImage) {
	const { mediaFiles, ...fields } = input;
	const assets = {};
	for (const [uploadSlot, file] of Object.entries({
		...mediaFiles,
		cardImage,
		heroImage
	})) {
		if (!file) continue;
		if (![
			"image/jpeg",
			"image/png",
			"image/webp"
		].includes(file.type) || file.size > 5242880) throw new Error("Choose a JPG, PNG or WebP up to 5 MB.");
		const auth = await apiRequest(path, {
			method,
			body: { uploadSlot }
		});
		const upload = new FormData();
		for (const key of [
			"token",
			"expire",
			"signature",
			"publicKey",
			"folder"
		]) upload.append(key, String(auth[key]));
		upload.append("fileName", uploadSlot + "." + file.type.split("/")[1]);
		upload.append("file", file);
		const result = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
			method: "POST",
			body: upload,
			credentials: "omit",
			redirect: "error"
		});
		if (!result.ok) throw new Error("ImageKit upload failed. Please retry.");
		const image = await result.json();
		if (typeof image.fileId !== "string") throw new Error("ImageKit did not return an image ID.");
		assets[uploadSlot] = {
			fileId: image.fileId,
			token: auth.token
		};
	}
	return {
		data: JSON.stringify(fields),
		assets
	};
}
var createSafarSurakshaPlan = async (input, cardImage, heroImage) => {
	return (await apiRequest("/api/admin/safar-suraksha/plans", {
		method: "POST",
		body: await planBody("/api/admin/safar-suraksha/plans", "POST", input, cardImage, heroImage)
	})).plan;
};
var updateSafarSurakshaPlan = async (_id, input, cardImage, heroImage) => {
	return (await apiRequest(`/api/admin/safar-suraksha/plans/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: await planBody(`/api/admin/safar-suraksha/plans/${encodeURIComponent(_id)}`, "PUT", input, cardImage, heroImage)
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
