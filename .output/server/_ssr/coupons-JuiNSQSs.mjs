import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { D as Plus, St as CircleAlert, j as Pencil } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card-BXHB6AHf.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { r as ROLE_LABELS } from "./auth-C1kPm0Sp.mjs";
import { t as Badge } from "./badge-CLNHRYfO.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-CPZ62iGm.mjs";
import { n as SheetContent, o as SheetTitle, r as SheetDescription, t as Sheet } from "./sheet-F1mG_lbj.mjs";
import { r as PagedList, t as AdminSearch } from "./AdminControls-B_ef55Oz.mjs";
import { n as getServices } from "./serviceMaster-B5xml9mn.mjs";
import { a as updateCouponStatus, r as getCoupons } from "./couponService-dC322ZHG.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/coupons-JuiNSQSs.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATUS_BADGE_CLASS = {
	active: "border-success-300 bg-success-50 text-success-800",
	inactive: "border-danger-300 bg-danger-50 text-danger-800"
};
var formatRupees = (amount) => `₹${(amount ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
var formatDate = (iso) => new Date(iso).toLocaleString("en-IN", {
	dateStyle: "medium",
	timeStyle: "short"
});
function AdminCouponsPage() {
	const [services, setServices] = (0, import_react.useState)([]), [query, setQuery] = (0, import_react.useState)(""), [kind, setKind] = (0, import_react.useState)(""), [status, setStatus] = (0, import_react.useState)(""), [service, setService] = (0, import_react.useState)(""), [selected, setSelected] = (0, import_react.useState)("");
	const [coupons, setCoupons] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [savingId, setSavingId] = (0, import_react.useState)(null);
	const loadCoupons = (0, import_react.useCallback)(async () => {
		try {
			const [list, options] = await Promise.all([getCoupons(), getServices(true)]);
			setCoupons(list);
			setServices(options);
			setError("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load coupons.");
		} finally {
			setIsLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		loadCoupons();
	}, [loadCoupons]);
	const handleStatusChange = async (coupon, status) => {
		if (savingId || coupon.status === status) return;
		setSavingId(coupon._id);
		setError("");
		try {
			const updated = await updateCouponStatus(coupon._id, status);
			setCoupons((current) => current.map((item) => item._id === updated._id ? updated : item));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update status.");
		} finally {
			setSavingId(null);
		}
	};
	const detail = coupons.find((c) => c._id === selected);
	const applies = (c, x) => c.allServices || (c.serviceIds.length ? c.serviceIds.includes(x._id) : x.code === "SAFAR_SURAKSHA");
	const scope = (c) => c.allServices ? "All services" : services.filter((x) => applies(c, x)).map((x) => x.name).join(", ") || "Unavailable";
	const state = (c) => c.expired ? "Expired" : c.status === "inactive" || c.partnerId && c.agent?.status !== "active" ? "Inactive" : c.maxUses && c.uses >= c.maxUses ? "Exhausted" : "Active";
	const rows = coupons.filter((c) => (!kind || (c.agent?.role ?? "admin") === kind) && (!status || state(c) === status) && (!service || services.some((x) => x._id === service && applies(c, x))) && [c.code, c.agent?.name ?? "Admin"].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
	const active = rows.filter((c) => state(c) === "Active").length;
	const sum = (key) => rows.reduce((n, c) => n + c[key], 0);
	const field = "h-10 min-w-0 max-w-full rounded-lg border bg-surface px-2 text-sm";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Coupons"
			}) }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6",
				children: Object.entries({
					"Total coupons": rows.length,
					Active: active,
					"Inactive / unavailable": rows.length - active,
					"Confirmed uses": sum("uses"),
					"Total discount": formatRupees(sum("totalDiscount")),
					Commission: formatRupees(sum("totalEarned"))
				}).map(([k, v], i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rounded-xl border p-3 shadow-sm " + (i ? "bg-surface" : "bg-primary text-primary-foreground"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs opacity-80",
						children: k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
						className: "mt-1 block break-words text-lg",
						children: isLoading ? "—" : v
					})]
				}, k))
			}),
			detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: true,
				onOpenChange: (open) => {
					if (!open) setSelected("");
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
					className: "w-full space-y-5 overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: detail.code }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetDescription, { children: [
							detail.agent?.name ?? "Admin",
							" · ",
							state(detail)
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "space-y-3 text-sm",
							children: Object.entries({
								Services: scope(detail),
								"Customer discount": formatRupees(detail.discountAmount),
								"Valid through (IST)": detail.expiresOn ?? "No expiry",
								"Total uses": detail.maxUses ?? "Unlimited",
								"Uses per mobile": detail.perCustomer ?? "Unlimited",
								"Confirmed uses": detail.uses,
								"Discount given": formatRupees(detail.totalDiscount),
								"Commission earned": formatRupees(detail.totalEarned),
								Created: formatDate(detail.createdAt)
							}).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-3 border-b pb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: k }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "text-right font-semibold",
									children: v
								})]
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/coupon-usage",
								search: { coupon: detail._id },
								children: "View usage history"
							})
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-row items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
					"All coupons",
					" ",
					!isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-normal text-muted-foreground",
						children: [
							"(",
							coupons.length,
							")"
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/admin/coupons/new",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Add coupon"]
					})
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 pt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "w-full sm:w-64",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSearch, {
							value: query,
							onChange: setQuery,
							placeholder: "Coupon code or partner"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						"aria-label": "Category",
						value: kind,
						onChange: (e) => setKind(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "All categories"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "admin",
								children: "Admin"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "on_role_agent",
								children: "Agent"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "off_role_agent",
								children: "Wahano Franchise"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						"aria-label": "Filter service",
						value: service,
						onChange: (e) => setService(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All services"
						}), services.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: x._id,
							children: x.name
						}, x._id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: field,
						"aria-label": "Filter status",
						value: status,
						onChange: (e) => setStatus(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "All statuses"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Active" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Inactive" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Expired" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "Exhausted" })
						]
					})
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2,
					3
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full bg-muted" }, row))
			}) : coupons.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No coupons yet. Click “Add coupon” to create one."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
				rows,
				empty: "No matching coupons",
				children: (list, offset) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "w-12",
						children: "#"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Services" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Coupon code" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Owner" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Discount"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Times used"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Commission"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "text-right",
						children: "Action"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: list.map((coupon, index) => {
					const isSaving = savingId === coupon._id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-muted-foreground",
							children: offset + index + 1
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "max-w-44 text-sm text-muted-foreground",
							children: scope(coupon)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "font-mono font-semibold",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "text-primary underline",
								onClick: () => setSelected(coupon._id),
								children: coupon.code
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
							className: "min-w-36 font-medium",
							children: [
								coupon.agent?.name ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: coupon.partnerId ? "Former partner" : "Admin"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", {
									className: "block text-muted-foreground",
									children: coupon.agent ? ROLE_LABELS[coupon.agent.role] : coupon.partnerId ? "Unavailable" : ""
								}),
								" "
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap text-right",
							children: formatRupees(coupon.discountAmount)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
							className: "text-right",
							children: [coupon.uses, coupon.maxUses ? " / " + coupon.maxUses : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap text-right font-semibold",
							children: formatRupees(coupon.totalEarned)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							className: `capitalize ${STATUS_BADGE_CLASS[state(coupon) === "Active" ? "active" : "inactive"]}`,
							children: state(coupon)
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										size: "sm",
										variant: "outline",
										disabled: isSaving || savingId !== null,
										onClick: () => void handleStatusChange(coupon, coupon.status === "active" ? "inactive" : "active"),
										children: coupon.status === "active" ? "Deactivate" : "Activate"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => setSelected(coupon._id),
										children: "Details"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										size: "sm",
										variant: "outline",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/admin/coupons/$id/edit",
											params: { id: coupon._id },
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit"]
										})
									})
								]
							})
						})
					] }, coupon._id);
				}) })] })
			}, JSON.stringify([
				query,
				service,
				status,
				kind
			])) })] })
		]
	});
}
//#endregion
export { AdminCouponsPage as component };
