//#region node_modules/.nitro/vite/services/ssr/assets/api-C1mvH5KA.js
var resolveBaseUrl = () => {
	return `http://127.0.0.1:${process.env["PORT"] || "5000"}`;
};
var API_BASE_URL = resolveBaseUrl();
var ApiError = class extends Error {
	status;
	constructor(message, status) {
		super(message);
		this.name = "ApiError";
		this.status = status;
	}
};
async function apiRequest(path, { method = "GET", body } = {}) {
	const init = {
		method,
		credentials: "include"
	};
	if (body instanceof FormData) init.body = body;
	else if (body !== void 0) {
		init.headers = { "Content-Type": "application/json" };
		init.body = JSON.stringify(body);
	}
	let response;
	try {
		response = await fetch(`${API_BASE_URL}${path}`, init);
	} catch {
		throw new ApiError("Unable to reach the server. Please try again.", 0);
	}
	const data = await response.json().catch(() => null);
	if (!response.ok) throw new ApiError(data?.message || `Request failed (${response.status}). Please try again.`, response.status);
	return data;
}
//#endregion
export { ApiError as n, apiRequest as r, API_BASE_URL as t };
