//#region node_modules/.nitro/vite/services/ssr/assets/period-BiGaIXGv.js
var dayIST = (time) => new Date(new Date(time).getTime() + 198e5).toISOString().slice(0, 10);
var periods = {
	all: "All time",
	today: "Today",
	yesterday: "Yesterday",
	thisWeek: "This week",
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
		case "thisWeek": return {
			mode,
			from: dayIST(Date.parse(today) - (new Date(today).getUTCDay() + 6) % 7 * 864e5),
			to: today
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
export { rangeFor as i, includesDay as n, periods as r, dayIST as t };
