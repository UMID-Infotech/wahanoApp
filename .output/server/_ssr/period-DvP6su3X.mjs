import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/period-DvP6su3X.js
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
	month: "This month",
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
function salesSeries(rows, period) {
	if (!rows.length) return [];
	const dates = rows.map((r) => dayIST(r.createdAt)).sort();
	const first = period.from || dates[0], last = period.to || dates[dates.length - 1];
	const monthly = Date.parse(last) - Date.parse(first) > 3888e6;
	const key = (iso) => iso.slice(0, monthly ? 7 : 10);
	const totals = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const k = key(dayIST(row.createdAt));
		totals.set(k, (totals.get(k) ?? 0) + Math.round(row.totalAmount * 100));
	}
	const series = [];
	const date = new Date(first);
	if (monthly) date.setUTCDate(1);
	while (date.getTime() <= Date.parse(last)) {
		const k = key(date.toISOString());
		series.push({
			label: date.toLocaleDateString("en-IN", {
				month: "short",
				...monthly ? { year: "2-digit" } : { day: "numeric" },
				timeZone: "UTC"
			}),
			amount: (totals.get(k) ?? 0) / 100
		});
		if (monthly) date.setUTCMonth(date.getUTCMonth() + 1);
		else date.setUTCDate(date.getUTCDate() + 1);
	}
	return series;
}
//#endregion
export { rangeFor as a, periods as i, dayIST as n, salesSeries as o, includesDay as r, useSalesPeriod as s, SalesPeriod as t };
