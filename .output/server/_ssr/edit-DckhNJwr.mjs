import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert, Kt as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { t as Route } from "./edit-BEuNcPi3.mjs";
import { t as EducationVideoForm } from "./EducationVideoForm-0R7z2lt5.mjs";
import { o as updateEducationVideo, r as getAdminEducationVideoById } from "./educationService-DXK31kq7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/edit-DckhNJwr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EditEducationVideoPage() {
	const { id } = Route.useParams();
	const navigate = useNavigate();
	const [video, setVideo] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setIsLoading(true);
		setLoadError("");
		getAdminEducationVideoById(id).then((data) => {
			if (!cancelled) setVideo(data);
		}).catch((err) => {
			if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load the video.");
		}).finally(() => {
			if (!cancelled) setIsLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [id]);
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
					to: "/admin/education",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), "Back to videos"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Edit Education Video"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Update the video details. Changes appear on the Wahano Safar Suraksha page right after saving."
			})] })]
		}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: [
				0,
				1,
				2
			].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-40 w-full bg-muted" }, row))
		}) : loadError || !video ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
			variant: "destructive",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: loadError || "Video not found." })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EducationVideoForm, {
			mode: "edit",
			initialVideo: video,
			onSubmit: async (payload, imageFile) => {
				await updateEducationVideo(video._id, payload, imageFile);
				await navigate({ to: "/admin/education" });
			}
		}, video._id)]
	});
}
//#endregion
export { EditEducationVideoPage as component };
