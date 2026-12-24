import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/IconPicker-mxJNH7de.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var action = "rounded-lg border px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary disabled:opacity-50";
var modes = [
	"Upload",
	"CDN URL",
	"Media Library"
];
var limit = 512e3;
function remote(s) {
	try {
		const url = new URL(s);
		return s.length <= 500 && /^https:\/\/[^\s\\]+$/i.test(s) && !url.username && !url.password;
	} catch {
		return false;
	}
}
async function renderIcon(file) {
	if (file.size > limit || ![
		"image/svg+xml",
		"image/webp",
		"image/png"
	].includes(file.type)) throw Error("Choose a PNG, WebP or SVG up to 500 KB.");
	const src = URL.createObjectURL(file);
	try {
		const image = new Image();
		image.src = src;
		await image.decode().catch(() => {
			throw Error("Cannot read this image.");
		});
		const { naturalWidth: w, naturalHeight: h } = image;
		if (!w || !h || w * h > 16777216) throw Error("Invalid or oversized image dimensions.");
		const canvas = document.createElement("canvas");
		canvas.width = canvas.height = 512;
		const ctx = canvas.getContext("2d");
		if (!ctx) throw Error("Image conversion is unavailable.");
		const scale = 512 / Math.max(w, h);
		ctx.drawImage(image, (512 - w * scale) / 2, (512 - h * scale) / 2, w * scale, h * scale);
		const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
		if (!blob || blob.size > limit) throw Error("Processed icon exceeds 500 KB. Try a simpler image.");
		return blob;
	} finally {
		URL.revokeObjectURL(src);
	}
}
function IconPicker({ value, onChange, label = "Service icon", endpoint, busy, setBusy }) {
	const fileInput = (0, import_react.useRef)(null);
	const [mode, select] = (0, import_react.useState)("Upload");
	const [library, show] = (0, import_react.useState)();
	const [page, at] = (0, import_react.useState)(0);
	const [error, fail] = (0, import_react.useState)("");
	const [broken, mark] = (0, import_react.useState)("");
	function apply(url) {
		onChange(url);
		mark("");
		fail("");
	}
	async function run(fn) {
		setBusy(true);
		fail("");
		try {
			await fn();
		} catch (e) {
			fail(e instanceof Error ? e.message : "Please retry.");
		} finally {
			setBusy(false);
		}
	}
	function browse(n) {
		run(async () => {
			const result = await apiRequest(endpoint + "?page=" + n);
			show(result);
			at(n);
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "min-w-0 space-y-3 rounded-xl border p-4 sm:col-span-2",
		disabled: busy,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
				className: "px-1 font-semibold",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid size-16 shrink-0 place-items-center rounded-xl border bg-section",
						children: remote(value) && broken !== value ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							alt: label + " preview",
							referrerPolicy: "no-referrer",
							className: "size-12 object-contain",
							src: value,
							onError: () => mark(value)
						}, value) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-muted-foreground",
							children: "Icon"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm",
								children: value ? "Choose a replacement or remove the icon." : "Optional · 512 × 512 px recommended"
							}),
							value && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-xs text-muted-foreground",
								title: value,
								children: value
							}),
							value && broken === value && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "status",
								children: "Preview unavailable. Check the URL."
							})
						]
					}),
					value && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: action,
						onClick: () => apply(""),
						children: "Remove"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: modes.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": m === mode,
					className: m === mode ? "rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground" : action,
					onClick: () => {
						if (m === "Upload") fileInput.current?.click();
						select(m);
						fail("");
						if (m === "Media Library") browse(0);
					},
					children: m
				}, m))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				"aria-label": "Upload " + label.toLowerCase(),
				type: "file",
				accept: "image/png,image/webp,image/svg+xml",
				ref: fileInput,
				hidden: true,
				onChange: (e) => {
					const file = e.currentTarget.files?.[0];
					e.currentTarget.value = "";
					if (file) run(async () => {
						const body = new FormData();
						body.append("icon", await renderIcon(file), "service.png");
						apply((await apiRequest(endpoint, {
							method: "POST",
							body
						})).url);
					});
				}
			}),
			mode === "Upload" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "PNG, WebP or SVG · 500 KB max · Saved immediately to ImageKit as a 512 × 512 PNG. Save the form to apply it."
			}) }) : mode === "CDN URL" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				"aria-label": label + " CDN URL",
				type: "text",
				inputMode: "url",
				maxLength: 500,
				value,
				placeholder: "https://…",
				className: "w-full rounded-lg border bg-surface p-2 text-sm",
				onChange: (e) => apply(e.target.value.trim())
			}) : library && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-3 gap-2 sm:grid-cols-6",
					children: library.icons.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "rounded-lg border p-2 hover:bg-secondary aria-pressed:border-primary",
						"aria-pressed": value === i.url,
						onClick: () => apply(i.url),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							alt: "",
							loading: "lazy",
							className: "mx-auto size-10 object-contain",
							src: i.url
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block truncate text-xs",
							children: i.name
						})]
					}, i.url))
				}),
				!library.icons.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No icons in this folder yet." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [page > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: action,
						onClick: () => browse(page - 1),
						children: "Previous"
					}), library.more && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: action,
						onClick: () => browse(page + 1),
						children: "Next"
					})]
				})
			] }),
			busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: "Working…"
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-danger",
				children: error
			})
		]
	});
}
//#endregion
export { remote as n, IconPicker as t };
