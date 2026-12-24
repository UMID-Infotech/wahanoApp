import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Et as CircleAlert, I as Pencil, dt as Eye, ft as EyeOff, h as Trash2, j as Plus, pt as ExternalLink } from "../_libs/lucide-react.mjs";
import { c as updateSafarSurakshaPlanStatus, i as getAdminSafarSurakshaPlans, n as deleteSafarSurakshaPlan } from "./safarSurakshaPlanService-CfAcnrxM.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, t as Card } from "./card-akYOgVWB.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { t as Badge } from "./badge-DwwjjpeI.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-pYlRlcWo.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-Bn7lBN56.mjs";
import { r as useScope } from "./scope-B9NbQQzB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/wahano-safar-suraksha-plans-CSpiN9In.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AdminSafarSurakshaPlansPage() {
	const scope = useScope();
	const [allPlans, setPlans] = (0, import_react.useState)([]);
	const plans = allPlans.filter((plan) => !scope.id || (plan.serviceId ? plan.serviceId === scope.id : scope.code === "SAFAR_SURAKSHA"));
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [statusUpdatingId, setStatusUpdatingId] = (0, import_react.useState)(null);
	const [planToDelete, setPlanToDelete] = (0, import_react.useState)(null);
	const [isDeleting, setIsDeleting] = (0, import_react.useState)(false);
	const loadPlans = (0, import_react.useCallback)(async () => {
		try {
			setPlans(await getAdminSafarSurakshaPlans());
			setError("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load plans.");
		} finally {
			setIsLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		loadPlans();
	}, [loadPlans]);
	const handleToggleStatus = async (plan) => {
		setStatusUpdatingId(plan._id);
		try {
			const updated = await updateSafarSurakshaPlanStatus(plan._id, plan.status === "active" ? "inactive" : "active");
			setPlans((current) => current.map((item) => item._id === updated._id ? updated : item));
			setError("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update status.");
		} finally {
			setStatusUpdatingId(null);
		}
	};
	const handleConfirmDelete = async () => {
		if (!planToDelete) return;
		setIsDeleting(true);
		try {
			await deleteSafarSurakshaPlan(planToDelete._id);
			setPlans((current) => current.filter((plan) => plan._id !== planToDelete._id));
			setError("");
			setPlanToDelete(null);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to delete plan.");
			setPlanToDelete(null);
		} finally {
			setIsDeleting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Plans & Services"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Manage service plans and content for the website and mobile app."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "flex flex-row items-center justify-between space-y-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
					"All plans",
					" ",
					!isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-normal text-muted-foreground",
						children: [
							"(",
							plans.length,
							")"
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/admin/wahano-safar-suraksha-plans/new",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Create Services & Plan"]
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-16 w-full bg-muted" }, row))
			}) : plans.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No plans yet. Click “Create Services & Plan” to create the first one."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-28",
					children: "Image"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Plan" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Provider" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Price" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Highlights / Benefits" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					className: "w-80 text-right",
					children: "Action"
				})
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: plans.map((plan) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: plan.image.card,
					alt: "",
					loading: "lazy",
					className: "aspect-[4/3] w-24 rounded-md border object-cover"
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
					className: "min-w-56",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: plan.name.en
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-muted-foreground",
							children: plan.name.hinglish
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-0.5 font-mono text-[11px] text-muted-foreground",
							children: ["/", plan.slug]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [plan.provider.name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: (plan.serviceCode ?? "SAFAR_SURAKSHA") === "SAFAR_SURAKSHA" ? plan.providerPlanId ? "Lawyered #" + plan.providerPlanId : "Set Lawyered Plan ID" : plan.serviceCode
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
					className: "whitespace-nowrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-medium",
							children: ["₹", plan.price.amount.toLocaleString("en-IN")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted-foreground",
							children: plan.validityDays ? " · " + plan.validityDays + " days" : ""
						}),
						plan.price.isPlaceholder && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] text-muted-foreground",
							children: "Indicative"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
					className: "whitespace-nowrap text-sm text-muted-foreground",
					children: [
						plan.highlights.length,
						" highlights ·",
						" ",
						plan.benefits.length,
						" benefits"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "outline",
						className: plan.status === "active" ? "border-success-300 bg-success-50 text-success-800" : "border-copy-300 bg-copy-50 text-copy-700",
						children: plan.status === "active" ? "Active" : "Inactive"
					}), plan.featured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						variant: "secondary",
						className: "ml-1.5",
						children: "Featured"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
					className: "text-right",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-end gap-2",
						children: [
							plan.status === "active" && (!plan.serviceCode || plan.serviceCode === "SAFAR_SURAKSHA") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "ghost",
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `/${plan.slug}`,
									target: "_blank",
									rel: "noreferrer",
									children: ["View", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								size: "sm",
								onClick: () => handleToggleStatus(plan),
								disabled: statusUpdatingId === plan._id,
								children: [plan.status === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {}), plan.status === "active" ? "Deactivate" : "Activate"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "destructive",
								size: "sm",
								onClick: () => setPlanToDelete(plan),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Delete"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/admin/wahano-safar-suraksha-plans/$id/edit",
									params: { id: plan._id },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit"]
								})
							})
						]
					})
				})
			] }, plan._id)) })] }) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: planToDelete !== null,
				onOpenChange: (open) => !open && !isDeleting && setPlanToDelete(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Delete this plan?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					"“",
					planToDelete?.name.en,
					"” will be permanently removed from the plan list, and any images uploaded for it will be deleted from ImageKit. This action cannot be undone. To hide a plan without deleting it, use Deactivate instead."
				] })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, {
					disabled: isDeleting,
					children: "Cancel"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "destructive",
					className: "text-paper",
					onClick: handleConfirmDelete,
					disabled: isDeleting,
					children: isDeleting ? "Deleting..." : "Yes, delete"
				})] })] })
			})
		]
	});
}
//#endregion
export { AdminSafarSurakshaPlansPage as component };
