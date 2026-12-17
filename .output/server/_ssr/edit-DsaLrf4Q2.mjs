import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { g as Link, v as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as CircleAlert, Kt as ArrowLeft, ft as Eye, pt as EyeOff } from "../_libs/lucide-react.mjs";
import { n as useAuth } from "./AuthContext-z4wOfcob.mjs";
import { t as cn } from "./utils-ClD7GAFb.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { n as AlertDescription, t as Alert } from "./alert-DhXRDjsB.mjs";
import { a as CardTitle, i as CardHeader, n as CardContent, r as CardDescription, t as Card } from "./card-akYOgVWB.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { t as Label } from "./label-B7oC1gia.mjs";
import { t as Skeleton } from "./skeleton-CljXD8RB.mjs";
import { i as USER_STATUS, r as ROLE_LABELS, t as ROLES } from "./auth-BUnA4EVc.mjs";
import { i as updateUser, n as getUserById } from "./userService-BTuxYDYL.mjs";
import { t as Route } from "./edit-ChVMp_ff.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/edit-DsaLrf4Q2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PasswordInput = import_react.forwardRef(({ className, disabled, ...props }, ref) => {
	const [isVisible, setIsVisible] = import_react.useState(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			ref,
			type: isVisible ? "text" : "password",
			disabled,
			className: cn("pr-10", className),
			...props
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => setIsVisible((current) => !current),
			disabled,
			"aria-label": isVisible ? "Hide password" : "Show password",
			"aria-pressed": isVisible,
			title: isVisible ? "Hide password" : "Show password",
			className: "absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
			children: isVisible ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-4" })
		})]
	});
});
PasswordInput.displayName = "PasswordInput";
var LIMITS = {
	nameMin: 2,
	nameMax: 100,
	emailMax: 254,
	passwordMin: 8,
	passwordMax: 72
};
var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var PHONE_PATTERN = /^[6-9]\d{9}$/;
var ROLE_OPTIONS = [
	{
		value: ROLES.SUB_ADMIN,
		label: "Sub-Admin"
	},
	{
		value: ROLES.ADMIN,
		label: ROLE_LABELS.admin
	},
	{
		value: ROLES.ON_ROLE_AGENT,
		label: ROLE_LABELS.on_role_agent
	},
	{
		value: ROLES.OFF_ROLE_AGENT,
		label: ROLE_LABELS.off_role_agent
	},
	{
		value: ROLES.DRIVER,
		label: ROLE_LABELS.driver
	}
];
var STATUS_OPTIONS = [
	{
		value: USER_STATUS.ACTIVE,
		label: "Active"
	},
	{
		value: USER_STATUS.INACTIVE,
		label: "Inactive"
	},
	{
		value: USER_STATUS.PENDING,
		label: "Pending"
	},
	{
		value: USER_STATUS.SUSPENDED,
		label: "Suspended"
	}
];
var selectClass = "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";
function UserForm({ initialUser, isSelf = false, onSubmit }) {
	const [name, setName] = (0, import_react.useState)(initialUser.name);
	const [email, setEmail] = (0, import_react.useState)(initialUser.email);
	const [phone, setPhone] = (0, import_react.useState)(initialUser.phone);
	const [permissions, change] = (0, import_react.useState)(initialUser.reviewPermissions ?? []);
	const [role, setRole] = (0, import_react.useState)(initialUser.role);
	const [status, setStatus] = (0, import_react.useState)(initialUser.status);
	const [password, setPassword] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [isSaving, setIsSaving] = (0, import_react.useState)(false);
	const validate = () => {
		const trimmedName = name.trim();
		if (trimmedName.length < LIMITS.nameMin || trimmedName.length > LIMITS.nameMax) return "Please enter the user's full name.";
		const trimmedEmail = email.trim();
		if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > LIMITS.emailMax) return "Please enter a valid email address.";
		if (phone && phone !== initialUser.phone && !PHONE_PATTERN.test(phone)) return "Please enter a valid 10-digit mobile number.";
		if (password.length > 0 && (password.length < LIMITS.passwordMin || password.length > LIMITS.passwordMax)) return `Password must be between ${LIMITS.passwordMin} and ${LIMITS.passwordMax} characters.`;
		return "";
	};
	const handleSubmit = async (event) => {
		event.preventDefault();
		if (isSaving) return;
		const validationError = validate();
		if (validationError) {
			setError(validationError);
			return;
		}
		setError("");
		setIsSaving(true);
		const payload = {
			name: name.trim(),
			email: email.trim(),
			phone,
			role,
			...role === ROLES.SUB_ADMIN ? { reviewPermissions: permissions } : {},
			status
		};
		if (password) payload.password = password;
		try {
			await onSubmit(payload);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save the user.");
			setIsSaving(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: handleSubmit,
		noValidate: true,
		className: "space-y-5",
		children: [
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
				variant: "destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: error })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "user-name",
					children: "Name"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "user-name",
					value: name,
					onChange: (e) => setName(e.target.value),
					placeholder: "Enter the full name",
					maxLength: LIMITS.nameMax,
					autoComplete: "off",
					disabled: isSaving
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "user-email",
						children: "Email"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "user-email",
						type: "email",
						inputMode: "email",
						value: email,
						onChange: (e) => setEmail(e.target.value),
						placeholder: "user@example.com",
						maxLength: LIMITS.emailMax,
						autoComplete: "off",
						disabled: isSaving
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
						htmlFor: "user-phone",
						children: [
							"Contact number",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-normal text-muted-foreground",
								children: "(optional)"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "flex h-9 items-center rounded-md border border-input px-3 text-sm text-muted-foreground",
							children: "+91"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
							id: "user-phone",
							type: "tel",
							inputMode: "numeric",
							value: phone,
							onChange: (e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10)),
							placeholder: "10 digit mobile number",
							maxLength: 10,
							autoComplete: "off",
							disabled: isSaving
						})]
					})]
				})]
			}),
			role === ROLES.SUB_ADMIN && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				disabled: isSaving || isSelf,
				className: "space-y-3 rounded-xl border p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "font-semibold",
						children: "Staff access"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Select only the required features. Saving permission changes signs this user out."
					}),
					Object.entries({
						reviews: "Read reviews",
						moderate: "View passenger contact and moderate reviews",
						rides: "Monitor rides",
						subscriptions: "View subscriptions and payments",
						discount: "Manage driver discounts",
						trials: "View trial balances",
						grant: "Allocate trial rides",
						pricing: "Manage plans and pricing",
						complaints: "View complaints and driver history",
						manageComplaints: "Update complaint status and resolution",
						dashboard: "View business dashboard",
						profit: "View estimated profit and margins",
						finance: "Read payments and financial reports",
						requests: "Create and cancel custom payment requests",
						export: "Export financial reports"
					}).map(([key, label]) => {
						const parent = {
							manageComplaints: "complaints",
							profit: "finance",
							requests: "finance",
							export: "finance",
							moderate: "reviews",
							discount: "subscriptions",
							grant: "trials"
						};
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: permissions.includes(key),
								disabled: !!parent[key] && !permissions.includes(parent[key]),
								onChange: (e) => change(e.target.checked ? [...permissions, key] : permissions.filter((p) => p !== key && parent[p] !== key))
							}), label]
						}, key);
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "user-role",
						children: "Role"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						id: "user-role",
						value: role,
						onChange: (e) => setRole(e.target.value),
						disabled: isSaving || isSelf,
						className: selectClass,
						children: ROLE_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							className: "text-copy-600",
							value: option.value,
							children: option.label
						}, option.value))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
						htmlFor: "user-status",
						children: "Status"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						id: "user-status",
						value: status,
						onChange: (e) => setStatus(e.target.value),
						disabled: isSaving || isSelf,
						className: selectClass,
						children: STATUS_OPTIONS.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							className: "text-copy-600",
							value: option.value,
							children: option.label
						}, option.value))
					})]
				})]
			}),
			isSelf && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "-mt-2 text-xs text-muted-foreground",
				children: "This is your own account, so your role and status cannot be changed here."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
						htmlFor: "user-password",
						children: [
							"New password",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-normal text-muted-foreground",
								children: "(optional)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PasswordInput, {
						id: "user-password",
						value: password,
						onChange: (e) => setPassword(e.target.value),
						placeholder: "Leave blank to keep the current password",
						maxLength: LIMITS.passwordMax,
						autoComplete: "new-password",
						disabled: isSaving
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Only fill this in to set a new password. Use the eye icon to see what you typed. The current password cannot be shown because it is stored securely."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex justify-end gap-3 pt-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					type: "button",
					variant: "outline",
					disabled: isSaving,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/admin/users",
						children: "Cancel"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					disabled: isSaving,
					children: isSaving ? "Saving..." : "Update user"
				})]
			})
		]
	});
}
function EditUserPage() {
	const { id } = Route.useParams();
	const navigate = useNavigate();
	const { user: currentAdmin } = useAuth();
	const [user, setUser] = (0, import_react.useState)(null);
	const [loadError, setLoadError] = (0, import_react.useState)("");
	const [isLoading, setIsLoading] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		setIsLoading(true);
		setLoadError("");
		getUserById(id).then((data) => {
			if (!cancelled) setUser(data);
		}).catch((err) => {
			if (!cancelled) setLoadError(err instanceof Error ? err.message : "Failed to load the user.");
		}).finally(() => {
			if (!cancelled) setIsLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				size: "sm",
				className: "-ml-3 text-muted-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/admin/users",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), "Back to Users"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-bold tracking-tight",
				children: "Edit User"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-muted-foreground",
				children: "Update the user's details or set a new password. Leave the password blank to keep the current one."
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, { children: "User details" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardDescription, { children: "Change the user's details, role, status or password." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardContent, { children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-4",
			children: [
				0,
				1,
				2,
				3
			].map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-full bg-muted" }, row))
		}) : loadError || !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Alert, {
			variant: "destructive",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDescription, { children: loadError || "User not found." })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserForm, {
			initialUser: user,
			isSelf: currentAdmin?.id === user._id,
			onSubmit: async (payload) => {
				await updateUser(user._id, payload);
				await navigate({ to: "/admin/users" });
			}
		}, user._id) })] })]
	});
}
//#endregion
export { EditUserPage as component };
