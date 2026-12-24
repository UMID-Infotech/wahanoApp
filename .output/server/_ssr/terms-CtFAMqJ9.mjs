import { r as __toESM } from "../_runtime.mjs";
import { r as apiRequest } from "./api-C1mvH5KA.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Textarea } from "./textarea-Bsumkz2q.mjs";
import { r as useScope } from "./scope-B9NbQQzB.mjs";
import { n as getServices } from "./serviceMaster-3Gy1UAPu.mjs";
import { t as select } from "./accessFormat-Bq2UkExd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/terms-CtFAMqJ9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var card = "space-y-5 rounded-2xl border bg-card p-5 shadow-sm";
var label = "grid min-w-0 gap-2 text-sm font-medium";
var path = "/api/admin/";
var titles = { terms: "Terms & conditions" };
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
	const query = useQuery({
		queryKey: ["edit", "service-content"],
		queryFn: async () => {
			const [services, data] = await Promise.all([getServices(true), apiRequest("/api/admin/service-content")]);
			return {
				...data,
				services
			};
		}
	});
	const client = useQueryClient();
	const [id, choose] = (0, import_react.useState)(""), [locale, language] = (0, import_react.useState)("en");
	const [message, notice] = (0, import_react.useState)(""), [error, fail] = (0, import_react.useState)(""), [busy, lock] = (0, import_react.useState)(false);
	const scope = useScope();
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
			notice("Changes saved.");
		} catch (e) {
			fail(e instanceof Error ? e.message : "Unable to save.");
		} finally {
			lock(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: titles[page]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Edit the terms for the selected service and language."
				})] })
			}),
			message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: message
			}),
			query.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Loading…" }) : query.error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				children: query.error.message
			}) : !service ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Create a service first." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: card,
				onSubmit: (e) => {
					e.preventDefault();
					const data = new FormData(e.currentTarget);
					const read = (k) => String(data.get(k) ?? "").trim();
					save("service-content/" + service, "PUT", {
						section: page,
						locale,
						terms: read("terms")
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
								className: select,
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
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid min-w-0 gap-2 text-sm font-medium sm:col-span-2",
							children: ["Terms & conditions", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
								name: "terms",
								rows: 14,
								maxLength: 3e4,
								defaultValue: row?.terms
							})]
						})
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
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-danger",
				children: error
			})
		]
	});
}
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WebsiteEditor, { page: "terms" });
//#endregion
export { SplitComponent as component };
