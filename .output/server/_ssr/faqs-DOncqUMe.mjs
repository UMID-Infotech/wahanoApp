import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { T as Plus, h as Trash2, k as Pencil, lt as CircleAlert } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-Bb9fv6RX.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card-DEbDtyKz.mjs";
import { t as Input } from "./input-CKsQnfXt.mjs";
import { t as Skeleton } from "./skeleton-DKEeCsGh.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-QQS4p0qv.mjs";
import { a as AlertDialogFooter, i as AlertDialogDescription, n as AlertDialogCancel, o as AlertDialogHeader, r as AlertDialogContent, s as AlertDialogTitle, t as AlertDialog } from "./alert-dialog-BPeLIcgl.mjs";
import { n as getServices, r as saveService, t as ServiceSelect } from "./serviceMaster-Bb34pqcT.mjs";
import { i as getAdminFaqs, n as deleteFaq } from "./faqService-zBJBmrrO.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/faqs-DOncqUMe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var blank = {
	_id: "",
	name: "",
	slug: "",
	code: "",
	description: "",
	icon: "",
	image: "",
	displayOrder: 0,
	isActive: false
};
function ServiceManager({ services, onSave }) {
	const [item, set] = (0, import_react.useState)(blank);
	const [busy, lock] = (0, import_react.useState)(false);
	const [message, notice] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		className: "rounded-xl border p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
				className: "cursor-pointer font-semibold",
				children: "Manage services"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "my-3 text-sm text-muted-foreground",
				children: "Inactive services keep their FAQs hidden. The service code stays fixed after creation."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: async (e) => {
					e.preventDefault();
					lock(true);
					notice("");
					try {
						const result = await saveService(item);
						onSave(result);
						set(result);
						notice("Service saved.");
					} catch (err) {
						notice(err instanceof Error ? err.message : "Save failed.");
					} finally {
						lock(false);
					}
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
					disabled: busy,
					className: "grid gap-4 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-1 text-sm",
							children: ["Service to edit", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "h-10 rounded-md border bg-background px-3",
								value: item._id,
								onChange: (e) => {
									notice("");
									set(services.find((s) => s._id === e.target.value) ?? blank);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "+ New service"
								}), services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s._id,
									children: s.name
								}, s._id))]
							})]
						}),
						[
							"name",
							"code",
							"slug",
							"description",
							"icon",
							"image"
						].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-1 text-sm capitalize",
							children: [k, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: [
									"name",
									"code",
									"slug"
								].includes(k),
								disabled: k === "code" && !!item._id,
								value: item[k],
								placeholder: k === "code" ? "SERVICE_CODE" : k === "slug" ? "service-slug" : "",
								onChange: (e) => set({
									...item,
									[k]: k === "code" ? e.target.value.toUpperCase() : e.target.value
								})
							})]
						}, k)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "grid gap-1 text-sm",
							children: ["Display order", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								required: true,
								type: "number",
								min: "0",
								value: item.displayOrder,
								onChange: (e) => set({
									...item,
									displayOrder: Number(e.target.value)
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: item.isActive,
								onChange: (e) => set({
									...item,
									isActive: e.target.checked
								})
							}), "Active service"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: item._id ? "Save service" : "Create service"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "mt-2 text-sm",
					children: message
				})]
			})
		]
	});
}
function AdminFaqsPage() {
	const [services, setServices] = (0, import_react.useState)([]);
	const [filter, setFilter] = (0, import_react.useState)("*");
	const [records, setFaqs] = (0, import_react.useState)([]);
	const faqs = records.filter((f) => filter === "*" || (f.serviceId ?? "") === filter);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [faqToDelete, setFaqToDelete] = (0, import_react.useState)(null);
	const [isDeleting, setIsDeleting] = (0, import_react.useState)(false);
	const loadFaqs = (0, import_react.useCallback)(async () => {
		try {
			const [items, options] = await Promise.all([getAdminFaqs(), getServices(true)]);
			setFaqs(items);
			setServices(options);
			setError("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load FAQs.");
		} finally {
			setIsLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		loadFaqs();
	}, [loadFaqs]);
	const handleConfirmDelete = async () => {
		if (!faqToDelete) return;
		setIsDeleting(true);
		try {
			await deleteFaq(faqToDelete._id);
			setFaqs((current) => current.filter((faq) => faq._id !== faqToDelete._id));
			setError("");
			setFaqToDelete(null);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to delete FAQ.");
			setFaqToDelete(null);
		} finally {
			setIsDeleting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "FAQs"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Manage general and service FAQs in English, Hindi and Hinglish."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceManager, {
				services,
				onSave: (saved) => setServices((old) => [...old.filter((s) => s._id !== saved._id), saved].sort((a, b) => a.displayOrder - b.displayOrder || a.name.localeCompare(b.name)))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ServiceSelect, {
				all: true,
				services,
				value: filter,
				onChange: setFilter
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row items-center justify-between space-y-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
					"FAQs",
					" ",
					!isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-normal text-muted-foreground",
						children: [
							"(",
							faqs.length,
							")"
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/admin/faqs/new",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add FAQ"]
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2,
					3
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full bg-muted" }, row))
			}) : faqs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No FAQs yet. Click “Add FAQ” to create the first one."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Service" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Order" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "ID" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Question (EN / HI / Hinglish)" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Answer (English)" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-48 text-right",
					children: "Action"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: faqs.map((faq) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-muted-foreground",
					children: faq.serviceId ? services.find((s) => s._id === faq.serviceId)?.name ?? "Unknown" : "General"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: !faq.isActive ? "Inactive" : faq.serviceId && !services.some((s) => s._id === faq.serviceId && s.isActive) ? "Service inactive" : "Active" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: faq.order }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "font-mono text-xs text-muted-foreground",
					children: faq.id
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
					className: "min-w-64 max-w-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: faq.question.en
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: faq.question.hi
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: faq.question.hinglish
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "min-w-72 max-w-md text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-3",
						title: faq.answer.en,
						children: faq.answer.en
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "destructive",
							size: "sm",
							onClick: () => setFaqToDelete(faq),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Delete"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							size: "sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/admin/faqs/$id/edit",
								params: { id: faq._id },
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit"]
							})
						})]
					})
				})
			] }, faq._id)) })] }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: faqToDelete !== null,
				onOpenChange: (open) => !open && !isDeleting && setFaqToDelete(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Delete this FAQ?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"“",
					faqToDelete?.question.en,
					"” will be permanently removed from the website. This action cannot be undone."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: isDeleting,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "destructive",
					className: "text-white",
					onClick: handleConfirmDelete,
					disabled: isDeleting,
					children: isDeleting ? "Deleting..." : "Yes, delete"
				})] })] })
			})
		]
	});
}
//#endregion
export { AdminFaqsPage as component };
