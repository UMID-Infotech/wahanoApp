import { t as API_BASE_URL } from "./api-C1mvH5KA.mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/VerificationDetails-DfL4pDEl.js
var import_jsx_runtime = require_jsx_runtime();
var states = {
	not_submitted: "Not submitted",
	pending: "Pending",
	resubmitted: "Resubmitted",
	approved: "Approved",
	rejected: "Rejected"
};
var sides = [
	"front",
	"rear",
	"left",
	"right"
];
var panel = "rounded-xl border bg-surface p-4 shadow-sm space-y-3";
function VerificationDetails({ p, path }) {
	const url = (slot) => API_BASE_URL + path + "/media/" + slot + "?v=" + encodeURIComponent(p.revision ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: panel,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Vehicle & driving licence"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
				className: "grid grid-cols-2 gap-4 text-sm sm:grid-cols-3",
				children: Object.entries({
					Registration: p.registration,
					"Make / model": p.make,
					Category: p.category,
					"Licence number": p.licence,
					"Valid through": p.validUntil?.slice(0, 10),
					Verification: states[p.verification]
				}).map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
					className: "text-xs text-copy-500",
					children: label
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
					className: "mt-1 font-medium break-words",
					children: value || "—"
				})] }, label))
			}),
			p.remarks && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "rounded-lg bg-danger-50 p-3 text-sm break-words text-danger-800",
				children: ["Correction requested · ", p.remarks]
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: panel,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Verification files"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [...sides, ...p.media.includes("licence") ? ["licence"] : []].map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", {
					className: "space-y-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
						className: "text-xs font-medium capitalize",
						children: slot
					}), p.media.includes(slot) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: url(slot),
						target: "_blank",
						rel: "noreferrer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							className: "aspect-video w-full rounded-lg bg-muted object-contain",
							src: url(slot),
							alt: slot + " photo"
						})
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "rounded-lg border border-dashed p-3 text-center text-xs text-copy-500",
						children: "No file"
					})]
				}, slot))
			}),
			p.media.includes("video") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
				className: "max-h-72 w-full rounded-lg",
				controls: true,
				preload: "metadata",
				src: url("video")
			}, url("video")) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-copy-500",
				children: "No verification video uploaded."
			})
		]
	})] });
}
//#endregion
export { states as i, panel as n, sides as r, VerificationDetails as t };
