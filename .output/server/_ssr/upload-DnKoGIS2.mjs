import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as CircleAlert, Gt as ArrowLeft, lt as FileUp } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-akYOgVWB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { n as ImageHint } from "./ImageGuidance-NZeNWBzY.mjs";
import { n as getDriverRegistrations } from "./driverRegistrationService-BlAr7oqH.mjs";
import { n as DocumentViewer, o as uploadDriverDocument, r as formatFileSize, t as DOCUMENT_ALLOWED_TYPES } from "./driverDocumentService-D-o6GYXw.mjs";
import { t as Route } from "./upload-DF8JGBV4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/upload-DnKoGIS2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function UploadDriverDocumentPage() {
	const { id } = Route.useParams();
	const navigate = useNavigate();
	const [driver, setDriver] = (0, import_react.useState)(null);
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [file, setFile] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let active = true;
		getDriverRegistrations().then((data) => active && setDriver(data.registrations.find((item) => item._id === id) ?? null)).catch((err) => active && setError(err instanceof Error ? err.message : "Failed to load the driver.")).finally(() => active && setIsLoading(false));
		return () => {
			active = false;
		};
	}, [id]);
	const handleFileChange = (event) => {
		const chosen = event.target.files?.[0] ?? null;
		if (!chosen) {
			setFile(null);
			return;
		}
		if (!DOCUMENT_ALLOWED_TYPES.includes(chosen.type)) {
			setError("Document must be a PDF, JPG, PNG or WebP file.");
			event.target.value = "";
			setFile(null);
			return;
		}
		if (chosen.size > 5242880) {
			setError("Document must be 5 MB or smaller.");
			event.target.value = "";
			setFile(null);
			return;
		}
		setError("");
		setFile(chosen);
	};
	const handleSubmit = async (event) => {
		event.preventDefault();
		if (!file) {
			setError("Please choose a document first.");
			return;
		}
		setError("");
		setIsSaving(true);
		try {
			await uploadDriverDocument(id, file);
			await navigate({ to: "/admin/drivers" });
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to upload the document.");
			setIsSaving(false);
		}
	};
	const isReupload = Boolean(driver?.document);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				size: "sm",
				className: "-ml-3 text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/admin/drivers",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), "Back to drivers"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: isReupload ? "Re-upload Document" : "Upload Document"
			}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "mt-2 h-5 w-64 bg-muted" }) : driver ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-muted-foreground",
				children: [
					"For",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-foreground",
						children: driver.name
					}),
					" ",
					"·",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-xs",
						children: driver.applicationNumber
					})
				]
			}) : null] })]
		}), !isLoading && !driver ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
			variant: "destructive",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error || "Driver registration not found." })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleSubmit,
			className: "space-y-6",
			children: [
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
					variant: "destructive",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
				}),
				isReupload && driver?.document && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Alert, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDescription, { children: [
					"Current document:",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: driver.document.fileName
					}),
					" ",
					"(",
					formatFileSize(driver.document.size),
					"). Submitting a new file replaces it."
				] }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "Document" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "PDF, JPG, PNG or WebP, up to 5 MB. The driver will see it in their dashboard under “View Doc”." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							type: "file",
							accept: DOCUMENT_ALLOWED_TYPES.join(","),
							onChange: handleFileChange,
							disabled: isSaving || isLoading,
							"aria-label": "Document",
							className: "max-w-sm cursor-pointer"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageHint, { kind: "document" }),
						file ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									"Preview — ",
									file.name,
									" (",
									formatFileSize(file.size),
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DocumentViewer, { file })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex h-48 flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { className: "size-8" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs",
								children: "No document selected"
							})]
						})
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						type: "button",
						variant: "outline",
						disabled: isSaving,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/admin/drivers",
							children: "Cancel"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: isSaving || isLoading || !file,
						children: isSaving ? "Uploading..." : "Submit"
					})]
				})
			]
		})]
	});
}
//#endregion
export { UploadDriverDocumentPage as component };
