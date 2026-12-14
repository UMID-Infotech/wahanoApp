import { n as apiRequest } from "./api-BpruqQzF.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/driverRegistrationService-BPMzMENT.js
var getDriverRegistrations = async () => {
	const data = await apiRequest("/api/admin/driver-registrations");
	return {
		registrations: data.registrations,
		stats: data.stats
	};
};
var getCouponUsage = async () => {
	const data = await apiRequest("/api/admin/coupon-usage");
	return {
		coupons: data.coupons,
		stats: data.stats
	};
};
//#endregion
export { getDriverRegistrations as n, getCouponUsage as t };
