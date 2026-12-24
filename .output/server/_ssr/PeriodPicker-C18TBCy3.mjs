import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Pt as CalendarDays } from "../_libs/lucide-react.mjs";
import { i as rangeFor, r as periods, t as dayIST } from "./period-BiGaIXGv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PeriodPicker-C18TBCy3.js
var import_jsx_runtime = require_jsx_runtime();
function PeriodPicker({ value, onChange, allowFuture = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-w-0 flex-wrap items-center gap-2 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "inline-flex h-10 items-center gap-2 rounded-lg border bg-surface px-3 font-medium shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "size-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
				"aria-label": "Sales period",
				className: "bg-transparent",
				value: value.mode,
				onChange: (e) => onChange(rangeFor(e.target.value)),
				children: Object.entries(periods).map(([id, text]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: id,
					children: text
				}, id))
			})]
		}), value.mode === "custom" && ["from", "to"].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "flex items-center gap-1 text-xs capitalize",
			children: [k, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "h-10 min-w-0 rounded-lg border bg-surface px-2",
				type: "date",
				value: value[k],
				max: k === "from" ? value.to : allowFuture ? void 0 : dayIST(Date.now()),
				min: k === "to" ? value.from : void 0,
				onChange: (e) => {
					if (e.target.validity.valid && e.target.value) onChange({
						...value,
						[k]: e.target.value
					});
				}
			})]
		}, k))]
	});
}
//#endregion
export { PeriodPicker as t };
