import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ImageGuidance-NZeNWBzY.js
var import_jsx_runtime = require_jsx_runtime();
var sizes = {
	webBanner: [
		"Website banner",
		1920,
		720,
		"Keep the subject on the right, away from the edges."
	],
	webCard: [
		"Website featured image",
		1200,
		600,
		"Keep important details near the centre."
	],
	mobileBanner: [
		"Mobile banner",
		1280,
		720,
		"Keep the subject centred."
	],
	mobileCard: [
		"Mobile featured image",
		1080,
		810,
		"Allow space around the subject."
	],
	thumbnail: [
		"Video thumbnail · web and mobile",
		1280,
		720,
		"Keep titles clear of the edges."
	],
	icon: [
		"Service icon",
		512,
		512,
		"Centre the icon."
	],
	vehicle: [
		"Vehicle photos",
		1600,
		1200,
		"Include the whole vehicle."
	],
	licence: [
		"Licence photo",
		1600,
		1e3,
		"Show all four corners without glare."
	],
	document: [
		"Document image",
		1654,
		2339,
		"For A4 scans. Keep the original shape and all text visible. Does not apply to PDFs."
	]
};
function spec(kind) {
	const [, w, h] = sizes[kind];
	function gcd(a, b) {
		return b ? gcd(b, a % b) : a;
	}
	const d = gcd(w, h);
	return {
		ratio: kind === "document" ? "A4 portrait (≈ 1:1.414)" : w / d + ":" + h / d,
		pixels: w + " × " + h + " px"
	};
}
function ImageHint({ kind }) {
	const { ratio, pixels } = spec(kind);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "block text-xs font-normal normal-case leading-5 text-muted-foreground",
		children: [
			"Recommended ·",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
				ratio,
				" · ",
				pixels
			] }),
			" ",
			"(W × H). ",
			sizes[kind][3]
		]
	});
}
function ImageGuide() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		className: "rounded-xl border p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
				className: "cursor-pointer font-semibold",
				children: "Image sizes for website, mobile and driver profiles"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "my-3",
				children: "Recommended sizes only. Preserve the original proportions and preview the image before saving."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Image" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Ratio" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Width × height" })
					] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: Object.keys(sizes).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								scope: "row",
								className: "py-2 pr-2",
								children: sizes[k][0]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "pr-2",
								children: spec(k).ratio
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: spec(k).pixels })
						]
					}, k)) })]
				})
			})
		]
	});
}
//#endregion
export { ImageHint as n, ImageGuide as t };
