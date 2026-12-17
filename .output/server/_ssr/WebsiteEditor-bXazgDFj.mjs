import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-oHqTKGFe.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { j as Plus, nt as Image } from "../_libs/lucide-react.mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { t as Input } from "./input-CiIRTtxB.mjs";
import { t as Textarea } from "./textarea-C87ixh2x.mjs";
import { r as useScope } from "./scope-B9NbQQzB.mjs";
import { t as getServices } from "./serviceMaster-BPqZJcLm.mjs";
import { n as stamp, t as select } from "./accessFormat-Bq2UkExd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/WebsiteEditor-bXazgDFj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var card = "space-y-5 rounded-2xl border bg-card p-5 shadow-sm";
var label = "grid min-w-0 gap-2 text-sm font-medium";
var path = "/api/admin/";
var titles = {
	terms: "Terms & conditions",
	instructions: "Instructions & benefits",
	banners: "Promotional banners"
};
function Services({ items, value, change }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: label,
		children: ["Service", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
			required: true,
			value,
			className: select + " w-full min-w-0",
			onChange: (e) => change(e.target.value),
			children: items.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
				value: s._id,
				children: [s.name, s.isActive ? "" : " · Inactive"]
			}, s._id))
		})]
	});
}
function WebsiteEditor({ page }) {
	const resource = page === "banners" ? "banners" : "service-content";
	const query = useQuery({
		queryKey: ["edit", resource],
		queryFn: async () => {
			const [services, data] = await Promise.all([getServices(true), apiRequest(path + resource)]);
			return {
				...data,
				services
			};
		}
	});
	const client = useQueryClient();
	const [id, choose] = (0, import_react.useState)(""), [locale, language] = (0, import_react.useState)("en");
	const [message, notice] = (0, import_react.useState)(""), [error, fail] = (0, import_react.useState)(""), [busy, lock] = (0, import_react.useState)(false);
	const [item, edit] = (0, import_react.useState)(null);
	const scope = useScope();
	const banners = query.data?.banners?.filter((b) => !scope.id || scope.id === b.service);
	const services = (query.data?.services ?? []).filter((s) => !scope.id || scope.id === s._id), service = id || services[0]?._id || "";
	const row = query.data?.content?.find((c) => c.service === service && c.locale === locale);
	function clear() {
		notice("");
		fail("");
	}
	async function save(url, method, body) {
		clear();
		lock(true);
		try {
			await apiRequest(path + url, {
				method,
				body
			});
			await query.refetch();
			client.invalidateQueries({ queryKey: ["website-content"] });
			edit(null);
			notice(method === "DELETE" ? "Banner deleted." : "Changes saved.");
		} catch (e) {
			fail(e instanceof Error ? e.message : "Unable to save.");
		} finally {
			lock(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: titles[page]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: page === "banners" ? "Manage placements and publishing times in IST." : "Publish service content in English, Hindi and Hinglish."
				})] }), page === "banners" && !item && service && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => {
						clear();
						edit({
							_id: "",
							service,
							title: "",
							image: "",
							active: false,
							order: 1,
							placement: "home",
							cta: "View details"
						});
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add banner"]
				})]
			}),
			query.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading…" }) : query.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => query.refetch(),
				children: "Retry loading"
			}) : !service ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Create a service first." }) : null,
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-success-700",
				children: message
			}),
			service && (page === "banners" ? item ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BannerForm, {
				services,
				item,
				cancel: () => {
					clear();
					edit(null);
				},
				busy,
				submit: (body) => save("banners" + (item._id ? "/" + item._id : ""), item._id ? "PUT" : "POST", body)
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4",
				children: [!banners?.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: card,
					children: "No banners yet."
				}), banners?.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "flex flex-wrap items-center gap-5 rounded-2xl border bg-card p-4 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							alt: "",
							src: previewUrl(b.image),
							className: "h-24 w-40 rounded-lg bg-muted object-contain"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1 space-y-1 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-primary",
									children: state(b)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "break-words text-lg font-bold",
									children: b.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									services.find((s) => s._id === b.service)?.name,
									" ·",
									" ",
									b.placement === "service" ? "Service page" : "Homepage",
									" ",
									"· #",
									b.order
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-muted-foreground",
									children: [
										b.startsAt ? stamp(b.startsAt) : "Immediate",
										" –",
										" ",
										b.endsAt ? stamp(b.endsAt) : "No end date"
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								disabled: busy,
								onClick: () => {
									clear();
									edit(b);
								},
								children: "Edit"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "destructive",
								disabled: busy,
								onClick: () => {
									if (window.confirm("Delete " + b.title + "?")) save("banners/" + b._id, "DELETE");
								},
								children: "Delete"
							})]
						})
					]
				}, b._id))]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: card,
				onSubmit: (e) => {
					e.preventDefault();
					const data = new FormData(e.currentTarget);
					const read = (k) => String(data.get(k) ?? "").trim();
					const lines = (k) => read(k).split("\n").map((v) => v.trim()).filter(Boolean);
					save("service-content/" + service, "PUT", {
						section: page,
						locale,
						...page === "terms" ? { terms: read("terms") } : {
							instructions: read("instructions"),
							promotion: read("promotion"),
							features: lines("features"),
							benefits: lines("benefits")
						}
					});
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						disabled: busy,
						className: "grid gap-4 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Services, {
							value: service,
							items: services,
							change: (v) => {
								clear();
								choose(v);
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: label,
							children: ["Language", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "h-10 rounded-lg border bg-surface px-3 text-sm",
								value: locale,
								onChange: (e) => {
									clear();
									language(e.target.value);
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "en",
										children: "English"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "hi",
										children: "Hindi"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "hinglish",
										children: "Hinglish"
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("fieldset", {
						disabled: busy,
						className: "grid gap-5 sm:grid-cols-2",
						children: page === "terms" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid min-w-0 gap-2 text-sm font-medium sm:col-span-2",
							children: ["Terms & conditions", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								name: "terms",
								rows: 14,
								maxLength: 3e4,
								defaultValue: row?.terms
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "grid min-w-0 gap-2 text-sm font-medium sm:col-span-2",
								children: ["Promotional text", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									name: "promotion",
									maxLength: 2e3,
									defaultValue: row?.promotion
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: label,
								children: ["Features · one per line", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									name: "features",
									rows: 5,
									defaultValue: row?.features?.join("\n")
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: label,
								children: ["Benefits · one per line", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									name: "benefits",
									rows: 5,
									defaultValue: row?.benefits?.join("\n")
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "grid min-w-0 gap-2 text-sm font-medium sm:col-span-2",
								children: ["Instructions", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
									name: "instructions",
									rows: 6,
									maxLength: 1e4,
									defaultValue: row?.instructions
								})]
							})
						] })
					}, page + service + locale),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: "Missing translations use available service content."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							children: "Save changes"
						})]
					})
				]
			})),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-danger",
				children: error
			})
		]
	});
}
function state(b) {
	if (!b.active) return "Inactive";
	if (b.endsAt && Date.parse(b.endsAt) <= Date.now()) return "Expired";
	if (b.startsAt && Date.parse(b.startsAt) > Date.now()) return "Scheduled";
	return "Active";
}
function previewUrl(src) {
	return src?.replace(/^\/api\/website\/media\//, "/api/admin/banners/");
}
function usePreview(file) {
	const [url, set] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!file) return;
		const next = URL.createObjectURL(file);
		set(next);
		return () => URL.revokeObjectURL(next);
	}, [file]);
	return file ? url : "";
}
var ist = (value) => value ? new Date(Date.parse(value) + 198e5).toISOString().slice(0, 16) : "";
function BannerForm({ services, item, busy, cancel, submit }) {
	const [b, set] = (0, import_react.useState)(item), [desktop, d] = (0, import_react.useState)(), [mobile, m] = (0, import_react.useState)(), [small, resize] = (0, import_react.useState)(false);
	const large = usePreview(desktop) || previewUrl(b.image), compact = usePreview(mobile) || previewUrl(b.mobileImage), src = small && compact ? compact : large;
	const slug = services.find((s) => s._id === b.service)?.slug;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]",
		onSubmit: (e) => {
			e.preventDefault();
			const body = new FormData(e.currentTarget);
			body.set("active", String(b.active));
			body.set("service", b.service);
			for (const k of ["startsAt", "endsAt"]) {
				const v = body.get(k);
				if (v) body.set(k, (/* @__PURE__ */ new Date(v + "+05:30")).toISOString());
			}
			if (desktop) body.set("cardImage", desktop);
			if (mobile) body.set("heroImage", mobile);
			submit(body);
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
			disabled: busy,
			className: "space-y-5 rounded-2xl border bg-card p-5 shadow-sm min-w-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: item._id ? "Edit banner" : "New banner"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: label,
					children: ["Title", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						name: "title",
						required: true,
						maxLength: 140,
						value: b.title,
						onChange: (e) => set({
							...b,
							title: e.target.value
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Services, {
							items: services,
							value: b.service,
							change: (service) => set({
								...b,
								service
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: label,
							children: ["Placement", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: select,
								name: "placement",
								defaultValue: b.placement ?? "home",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "home",
									children: "Homepage"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "service",
									children: "Service page"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: label,
							children: ["Desktop image", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "file",
								required: !b.image,
								accept: "image/png,image/webp,image/jpeg",
								onChange: (e) => d(e.target.files?.[0])
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: label,
							children: ["Mobile image", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "file",
								accept: "image/png,image/webp,image/jpeg",
								onChange: (e) => m(e.target.files?.[0])
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "JPG, PNG or WebP · 5 MB each. Desktop image is used if mobile is blank."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: label,
					children: ["CTA label", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						name: "cta",
						maxLength: 40,
						required: true,
						value: b.cta ?? "View details",
						onChange: (e) => set({
							...b,
							cta: e.target.value
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: label,
					children: ["Detail page URL (optional)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						name: "link",
						maxLength: 1500,
						placeholder: "/services/" + slug,
						value: b.link ?? "",
						onChange: (e) => set({
							...b,
							link: e.target.value
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "Leave blank for the service detail page, or enter a site path or HTTPS link."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: label,
							children: ["Start (IST)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "datetime-local",
								name: "startsAt",
								defaultValue: ist(b.startsAt)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: label,
							children: ["End (IST)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								type: "datetime-local",
								name: "endsAt",
								defaultValue: ist(b.endsAt)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: label,
							children: ["Display order", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: true,
								type: "number",
								min: 0,
								max: 999999,
								name: "order",
								defaultValue: b.order
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: b.active,
								onChange: (e) => set({
									...b,
									active: e.target.checked
								})
							}), "Active"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: cancel,
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						disabled: busy,
						children: "Save banner"
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "space-y-5 rounded-2xl border bg-card p-5 shadow-sm min-w-0 xl:sticky xl:top-24",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Preview"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "sm",
						onClick: () => resize(!small),
						children: small ? "Show desktop" : "Show mobile"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto overflow-hidden rounded-xl border " + (small ? "max-w-64" : ""),
					children: [src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						alt: "Banner preview",
						className: "max-h-80 w-full bg-muted object-contain",
						src
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid h-36 place-items-center bg-muted",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "break-all",
							children: b.title || "Banner title"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground",
							children: [b.cta ?? "View details", " →"]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "break-all text-xs text-muted-foreground",
					children: b.link || "/services/" + slug
				})
			]
		})]
	});
}
//#endregion
export { WebsiteEditor as t };
