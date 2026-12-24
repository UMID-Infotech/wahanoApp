import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Dt as ChevronRight, E as Search, Ot as ChevronLeft } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-AdSWVwZl.mjs";
import { t as Input } from "./input-52w3-xBn.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-Bn7lBN56.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AdminControls-BbaBBjuF.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AdminSearch({ value, onChange, placeholder }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-w-0 flex-1 sm:max-w-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute top-2.5 left-3 size-4 text-copy-500" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			type: "search",
			"aria-label": placeholder,
			placeholder,
			className: "pl-9",
			value,
			onChange: (e) => onChange(e.target.value)
		})]
	});
}
function PagedList({ rows, children, empty }) {
	const [page, setPage] = (0, import_react.useState)(1);
	const [size, setSize] = (0, import_react.useState)(10);
	if (!rows.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "status",
		className: "rounded-xl border border-dashed p-10 text-center text-sm text-copy-500",
		children: empty
	});
	const pages = Math.ceil(rows.length / size), current = Math.min(page, pages), start = (current - 1) * size;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [children(rows.slice(start, start + size), start), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		className: "mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs text-copy-600",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			"aria-live": "polite",
			children: [
				start + 1,
				"–",
				Math.min(start + size, rows.length),
				" of ",
				rows.length
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					"aria-label": "Rows per page",
					value: size,
					onChange: (e) => {
						setSize(Number(e.target.value));
						setPage(1);
					},
					className: "h-8 rounded-md border bg-surface px-1",
					children: [
						10,
						25,
						50
					].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
						value: n,
						children: [n, " rows"]
					}, n))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					"aria-label": "Previous page",
					disabled: current === 1,
					onClick: () => setPage(current - 1),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {})
				}),
				current,
				" / ",
				pages,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					"aria-label": "Next page",
					disabled: current === pages,
					onClick: () => setPage(current + 1),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {})
				})
			]
		})]
	})] });
}
function ConfirmAction({ title, description, action, close, confirm }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
		open: true,
		onOpenChange: (open) => {
			if (!open) close();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, {
			className: "max-w-[min(28rem,92vw)] rounded-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, { children: description })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Cancel" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: confirm,
				children: action
			})] })]
		})
	});
}
//#endregion
export { ConfirmAction as n, PagedList as r, AdminSearch as t };
