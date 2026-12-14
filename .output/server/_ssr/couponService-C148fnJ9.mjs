import { n as apiRequest } from "./api-B8NpxVIj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/couponService-C148fnJ9.js
var getCoupons = async () => {
	return (await apiRequest("/api/admin/coupons")).coupons;
};
var getCouponById = async (_id) => {
	return (await apiRequest(`/api/admin/coupons/${encodeURIComponent(_id)}`)).coupon;
};
var createCoupon = async (input) => {
	return (await apiRequest("/api/admin/coupons", {
		method: "POST",
		body: input
	})).coupon;
};
var updateCoupon = async (_id, input) => {
	return (await apiRequest(`/api/admin/coupons/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: input
	})).coupon;
};
var updateCouponStatus = async (_id, status) => {
	return (await apiRequest(`/api/admin/coupons/${_id}/status`, {
		method: "PATCH",
		body: { status }
	})).coupon;
};
//#endregion
export { updateCouponStatus as a, updateCoupon as i, getCouponById as n, getCoupons as r, createCoupon as t };
