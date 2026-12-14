import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as ArrowLeft } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-DV03ONDP.mjs";
import { t as EducationVideoForm } from "./EducationVideoForm-BI9tPjKP.mjs";
import { t as createEducationVideo } from "./educationService-DKlA4hsu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.education.new-BMEsg0S-.js
var import_jsx_runtime = require_jsx_runtime();
function AddEducationVideoPage() {
	const navigate = useNavigate();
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
				children: "Add Education Video"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "The new video appears in the Learn / Education section of the Wahano Safar Suraksha page."
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EducationVideoForm, {
			mode: "create",
			onSubmit: async (payload, imageFile) => {
				if (!imageFile) throw new Error("Please choose a featured image.");
				await createEducationVideo(payload, imageFile);
				await navigate({ to: "/admin/education" });
			}
		})]
	});
}
//#endregion
export { AddEducationVideoPage as component };
