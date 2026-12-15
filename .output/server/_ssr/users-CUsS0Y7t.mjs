import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { A as Pencil, b as SlidersHorizontal, ht as CircleAlert, m as Trash2 } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-CCy6fQ-1.mjs";
import { a as CardContent, c as CardTitle, i as Card, n as AlertDescription, s as CardHeader, t as Alert } from "./card-BXHB6AHf.mjs";
import { t as Input } from "./input-CiIRTtxB.mjs";
import { t as Label } from "./label-SbPlZxIo.mjs";
import { t as Skeleton } from "./skeleton-0XVNlO1a.mjs";
import { r as ROLE_LABELS } from "./auth-Dj8-dzaH.mjs";
import { t as Badge } from "./badge-CLNHRYfO.mjs";
import { a as TableHeader, i as TableHead, n as TableBody, o as TableRow, r as TableCell, t as Table } from "./table-CPZ62iGm.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-Ds6izStL.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { a as SheetHeader, i as SheetFooter, n as SheetContent, o as SheetTitle, r as SheetDescription, s as SheetTrigger, t as Sheet } from "./sheet-F1mG_lbj.mjs";
import { r as PagedList } from "./AdminControls-CKzgtu2f.mjs";
import { r as getUsers, t as deleteUser } from "./userService-CKHnbw2T.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/users-CUsS0Y7t.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NO_FILTERS = {
	role: "all",
	name: ""
};
var ROLE_FILTER_OPTIONS = [
	{
		value: "all",
		label: "All roles"
	},
	{
		value: "admin",
		label: ROLE_LABELS.admin
	},
	{
		value: "on_role_agent",
		label: "Agent"
	},
	{
		value: "off_role_agent",
		label: "Franchise"
	},
	{
		value: "driver",
		label: ROLE_LABELS.driver
	}
];
var STATUS_BADGE_CLASS = {
	active: "border-success-300 bg-success-50 text-success-800",
	inactive: "border-danger-300 bg-danger-50 text-danger-800",
	pending: "border-warning-300 bg-warning-50 text-warning-800",
	suspended: "border-danger-300 bg-danger-50 text-danger-800"
};
var formatDate = (iso) => new Date(iso).toLocaleString("en-IN", {
	dateStyle: "medium",
	timeStyle: "short"
});
function AdminUsersPage() {
	const { user: currentAdmin } = useAuth();
	const [users, setUsers] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	const [filters, setFilters] = (0, import_react.useState)(NO_FILTERS);
	const [isFilterOpen, setIsFilterOpen] = (0, import_react.useState)(false);
	const [userToDelete, setUserToDelete] = (0, import_react.useState)(null);
	const [isDeleting, setIsDeleting] = (0, import_react.useState)(false);
	const loadUsers = (0, import_react.useCallback)(async () => {
		try {
			setUsers(await getUsers());
			setError("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to load users.");
		} finally {
			setIsLoading(false);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		loadUsers();
	}, [loadUsers]);
	const trimmedName = filters.name.trim().toLowerCase();
	const activeFilterCount = [filters.role !== "all", trimmedName !== ""].filter(Boolean).length;
	const visibleUsers = users.filter((user) => {
		if (filters.role !== "all" && user.role !== filters.role) return false;
		if (trimmedName && !user.name.toLowerCase().includes(trimmedName)) return false;
		return true;
	});
	const updateFilter = (key, value) => {
		setFilters((current) => ({
			...current,
			[key]: value
		}));
	};
	const handleConfirmDelete = async () => {
		if (!userToDelete || isDeleting) return;
		setIsDeleting(true);
		setError("");
		try {
			await deleteUser(userToDelete._id);
			setUsers((current) => current.filter((item) => item._id !== userToDelete._id));
			setUserToDelete(null);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to delete the user.");
			setUserToDelete(null);
		} finally {
			setIsDeleting(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Users"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "All accounts including admins, agents, franchises and drivers."
			})] }),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-row flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardTitle, { children: [
						activeFilterCount > 0 ? "Filtered users" : "All users",
						" ",
						!isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-normal text-muted-foreground",
							children: [
								"(",
								activeFilterCount > 0 ? `${visibleUsers.length} of ${users.length}` : users.length,
								")"
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
						open: isFilterOpen,
						onOpenChange: setIsFilterOpen,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {}),
									"Filter",
									activeFilterCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground",
										children: activeFilterCount
									})
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
							className: "flex w-full flex-col sm:max-w-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: "Filter users" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Choose one or more filters. Users must match all of them." })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 space-y-5 overflow-y-auto py-6",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 space-x-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "filter-role",
											children: "Role"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											id: "filter-role",
											value: filters.role,
											onChange: (e) => updateFilter("role", e.target.value),
											className: "{selectClass}",
											children: ROLE_FILTER_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												className: "bg-surface",
												value: option.value,
												children: option.label
											}, option.value))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
											htmlFor: "filter-name",
											children: "Name"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "filter-name",
											value: filters.name,
											onChange: (e) => updateFilter("name", e.target.value),
											placeholder: "Search by user name",
											autoComplete: "off"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetFooter, {
									className: "gap-2 sm:space-x-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										disabled: activeFilterCount === 0,
										onClick: () => setFilters(NO_FILTERS),
										children: "Clear all"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "button",
										onClick: () => setIsFilterOpen(false),
										children: [
											"Show ",
											visibleUsers.length,
											" ",
											visibleUsers.length === 1 ? "user" : "users"
										]
									})]
								})
							]
						})]
					})]
				}), activeFilterCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted-foreground",
							children: "Filters:"
						}),
						filters.role !== "all" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "secondary",
							children: ROLE_LABELS[filters.role]
						}),
						trimmedName && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							variant: "secondary",
							children: ["Name: ", filters.name.trim()]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "link",
							size: "sm",
							className: "h-auto p-0",
							onClick: () => setFilters(NO_FILTERS),
							children: "Clear all"
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: [
					0,
					1,
					2,
					3
				].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-12 w-full bg-muted" }, row))
			}) : visibleUsers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-h-40 items-center justify-center rounded-lg border border-dashed",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: users.length === 0 ? "No users yet." : "No users match these filters."
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PagedList, {
				rows: visibleUsers,
				empty: "No users found",
				children: (rows, offset) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "w-12",
						children: "#"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Registered" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Name" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Email" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Contact number" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Role" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Status" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, { children: "Last login" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						className: "w-48 text-right",
						children: "Action"
					})
				] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: rows.map((user, index) => {
					const isSelf = currentAdmin?.id === user._id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-muted-foreground",
							children: offset + index + 1
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap text-sm text-muted-foreground",
							children: formatDate(user.createdAt)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
							className: "min-w-36 font-medium",
							children: [user.name, isSelf && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 text-xs font-normal text-muted-foreground",
								children: "(you)"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `mailto:${user.email}`,
							className: "text-sm underline-offset-4 hover:underline",
							children: user.email
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap",
							children: user.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: `tel:+91${user.phone}`,
								className: "text-sm underline-offset-4 hover:underline",
								children: ["+91 ", user.phone]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground",
								children: "—"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap",
							children: user.role === "on_role_agent" ? "Agent" : user.role === "off_role_agent" ? "Franchise" : ROLE_LABELS[user.role]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
							variant: "outline",
							className: `capitalize ${STATUS_BADGE_CLASS[user.status]}`,
							children: user.status
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "whitespace-nowrap text-sm text-muted-foreground",
							children: user.lastLogin ? formatDate(user.lastLogin) : "Never"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
							className: "text-right",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "inline-flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "sm",
									variant: "outline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/admin/users/$id/edit",
										params: { id: user._id },
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {}), "Edit"]
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									size: "sm",
									variant: "destructive",
									className: "text-paper",
									disabled: isSelf,
									title: isSelf ? "You cannot delete your own account" : void 0,
									onClick: () => setUserToDelete(user),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Delete"]
								})]
							})
						})
					] }, user._id);
				}) })] })
			}, JSON.stringify(filters)) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: userToDelete !== null,
				onOpenChange: (open) => !open && !isDeleting && setUserToDelete(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Delete this user?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, { children: [
					userToDelete?.name,
					" (",
					userToDelete ? ROLE_LABELS[userToDelete.role] : "",
					") will be permanently removed and will no longer be able to log in. Sold plans and payment records are kept. This action cannot be undone."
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
export { AdminUsersPage as component };
