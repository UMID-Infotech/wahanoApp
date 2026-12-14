//#region node_modules/.nitro/vite/services/ssr/assets/api-B8NpxVIj.js
var resolveBaseUrl = () => {
	const configured = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_API_URL": "https://wahano.in",
		"VITE_USER_NODE_ENV": "production"
	}["VITE_API_URL"]?.trim();
	if (configured) return configured.replace(/\/+$/, "");
	if (typeof window === "undefined") return `http://127.0.0.1:${typeof process !== "undefined" && process.env["PORT"] || "5000"}`;
	return "";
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
export { apiRequest as n, ApiError as t };
