import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { n as ImageHint } from "./ImageGuidance-NZeNWBzY.mjs";
import { t as DriverLayout } from "./DriverLayout-DZ5g8Lpl.mjs";
import { t as VerifiedBadge } from "./VerifiedBadge-nXK_7zdB.mjs";
import { i as states, r as sides, t as VerificationDetails } from "./VerificationDetails-DfL4pDEl.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/verification-D6nPI7mL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var path = "/api/driver/verification";
function Verification() {
	const { user } = useAuth();
	const { data: p, refetch, error } = useQuery({
		queryKey: ["verification", user?.id],
		queryFn: () => apiRequest(path),
		gcTime: 0,
		retry: false
	});
	const [message, tell] = (0, import_react.useState)(""), [saving, busy] = (0, import_react.useState)(false);
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		children: error.message
	});
	if (!p) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading profile…" });
	const editable = p.verification === "not_submitted" || p.verification === "rejected";
	async function submit(e) {
		e.preventDefault();
		if (saving) return;
		const body = new FormData(e.currentTarget);
		for (const [key, value] of [...body.entries()]) if (value instanceof File && !value.size) body.delete(key);
		else if (value instanceof File && value.size > (key === "video" ? 12 : 5) * 1024 * 1024) {
			tell("Photo limit is 5 MB. Video limit is 12 MB.");
			return;
		}
		busy(true);
		tell("");
		try {
			await apiRequest(path, {
				method: "POST",
				body
			});
			await refetch();
			tell("Submitted for verification.");
		} catch (err) {
			tell(err instanceof Error ? err.message : "Submission failed.");
		} finally {
			busy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Driver verification"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm",
				children: [
					p.name,
					" ",
					p.badge === "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifiedBadge, {}),
					" ·",
					" ",
					states[p.verification]
				]
			}),
			p.badge === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Verified Driver badge request pending" }),
			!editable && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerificationDetails, {
				path,
				p
			}),
			editable && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "rounded-xl border bg-surface p-4 shadow-sm space-y-3",
				children: [
					p.remarks && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "break-words text-danger-800",
						children: ["Correction requested · ", p.remarks]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "hidden",
						name: "revision",
						value: p.revision ?? ""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Licence and vehicle details"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 text-sm sm:grid-cols-2",
						children: [
							[
								"licence",
								"Licence number",
								p.licence
							],
							[
								"validUntil",
								"Valid through",
								p.validUntil?.slice(0, 10)
							],
							[
								"registration",
								"Registration number",
								p.registration
							],
							[
								"category",
								"Vehicle category",
								p.category
							],
							[
								"make",
								"Make / model",
								p.make
							]
						].map(([name, label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
							label,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: true,
								type: name === "validUntil" ? "date" : "text",
								name,
								defaultValue: value
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageHint, { kind: "vehicle" })
						] }, name))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "pt-3 font-semibold",
						children: "Vehicle photos"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-copy-600",
						children: "Upload all four sides again for each submission. JPG, PNG or WebP up to 5 MB each."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 text-sm sm:grid-cols-2",
						children: [
							sides.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "min-w-0 capitalize",
								children: [slot, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									required: true,
									type: "file",
									name: slot,
									accept: "image/png,image/jpeg,image/webp"
								})]
							}, slot)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "min-w-0",
								children: [
									"Licence photo (optional)",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "file",
										name: "licencePhoto",
										accept: "image/png,image/jpeg,image/webp"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageHint, { kind: "licence" })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "min-w-0",
								children: ["Video (optional, MP4 / WebM up to 12 MB)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									type: "file",
									name: "video",
									accept: "video/mp4,video/webm"
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						disabled: saving,
						children: saving ? "Submitting…" : p.verification === "rejected" ? "Resubmit profile" : "Submit for verification"
					})
				]
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm font-medium",
				children: message
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DriverLayout, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Verification, {}) });
//#endregion
export { SplitComponent as component };
