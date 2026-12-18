import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { gt as Download, mt as ExternalLink } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/driverDocumentService-D-o6GYXw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DocumentViewer({ file, url, mimeType, fileName, className = "h-[70vh]" }) {
	const [localUrl, setLocalUrl] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!file) {
			setLocalUrl("");
			return;
		}
		const objectUrl = URL.createObjectURL(file);
		setLocalUrl(objectUrl);
		return () => URL.revokeObjectURL(objectUrl);
	}, [file]);
	const source = file ? localUrl : url ?? "";
	const type = file ? file.type : mimeType ?? "";
	const name = fileName || file?.name || "document";
	if (!source) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: `w-full overflow-hidden rounded-lg border bg-muted ${className}`,
			children: type.startsWith("image/") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: source,
				alt: name,
				className: "size-full object-contain"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
				src: source,
				title: name,
				className: "size-full"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				size: "sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: source,
					target: "_blank",
					rel: "noreferrer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {}), "Open in new tab"]
				})
			}), !file && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "outline",
				size: "sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: source,
					target: "_blank",
					rel: "noreferrer",
					download: name,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {}), "Download"]
				})
			})]
		})]
	});
}
var DOCUMENT_ALLOWED_TYPES = [
	"application/pdf",
	"image/jpeg",
	"image/png",
	"image/webp"
];
var uploadDriverDocument = async (applicationId, file) => {
	const formData = new FormData();
	formData.append("document", file);
	await apiRequest(`/api/admin/driver-registrations/${applicationId}/document`, {
		method: "POST",
		body: formData
	});
};
var getAdminDocument = async (applicationId) => {
	return (await apiRequest(`/api/admin/driver-registrations/${applicationId}/document`)).document;
};
var getMyDocuments = async () => {
	return (await apiRequest("/api/driver/documents")).documents;
};
var formatFileSize = (bytes) => bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;
//#endregion
export { getMyDocuments as a, getAdminDocument as i, DocumentViewer as n, uploadDriverDocument as o, formatFileSize as r, DOCUMENT_ALLOWED_TYPES as t };
