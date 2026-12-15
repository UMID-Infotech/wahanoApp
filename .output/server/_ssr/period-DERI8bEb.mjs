import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/period-DERI8bEb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var SalesPeriod = (0, import_react.createContext)(null);
function useSalesPeriod() {
	const state = (0, import_react.useContext)(SalesPeriod);
	if (!state) throw new Error("Sales period requires the admin layout.");
	return state;
}
var dayIST = (time) => new Date(new Date(time).getTime() + 198e5).toISOString().slice(0, 10);
var periods = {
	all: "All time",
	today: "Today",
	yesterday: "Yesterday",
	week: "Last 7 days",
	thirty: "Last 30 days",
	month: "This month",
	year: "This year",
	previous: "Last month",
	custom: "Custom dates"
};
function rangeFor(mode, now = Date.now()) {
	const today = dayIST(now), yesterday = dayIST(now - 864e5);
	const first = today.slice(0, 8) + "01";
	const endPrevious = dayIST(Date.parse(first) - 864e5);
	switch (mode) {
		case "today": return {
			mode,
			from: today,
			to: today
		};
		case "yesterday": return {
			mode,
			from: yesterday,
			to: yesterday
		};
		case "week":
		case "thirty": return {
			mode,
			from: dayIST(now - (mode === "week" ? 6 : 29) * 864e5),
			to: today
		};
		case "year": return {
			mode,
			from: today.slice(0, 4) + "-01-01",
			to: today
		};
		case "previous": return {
			mode,
			from: endPrevious.slice(0, 8) + "01",
			to: endPrevious
		};
		case "month":
		case "custom": return {
			mode,
			from: first,
			to: today
		};
		default: return {
			mode: "all",
			from: "",
			to: ""
		};
	}
}
function includesDay(time, { from, to }) {
	const day = dayIST(time);
	return (!from || day >= from) && (!to || day <= to);
}
//#endregion
export { rangeFor as a, periods as i, dayIST as n, useSalesPeriod as o, includesDay as r, SalesPeriod as t };
