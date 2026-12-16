import { r as apiRequest } from "./api-oHqTKGFe.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/agentPanelService-CZ_LkcZV.js
var getMyReferralCodes = async () => {
	return (await apiRequest("/api/agent/referral-codes")).referralCodes;
};
var getMyEarnings = async () => {
	const data = await apiRequest("/api/agent/earnings");
	return {
		summary: data.summary,
		sales: data.sales
	};
};
var requestWithdrawal = async (applicationId) => {
	await apiRequest("/api/agent/withdrawals", {
		method: "POST",
		body: { applicationId }
	});
};
var getMySoldPlans = async () => {
	return (await apiRequest("/api/agent/sold-plans")).soldPlans;
};
var getMyAccounts = async () => {
	return (await apiRequest("/api/agent/accounts")).accounts;
};
var addAccount = async (input) => {
	await apiRequest("/api/agent/accounts", {
		method: "POST",
		body: input
	});
};
var setActiveAccount = async (accountId) => {
	await apiRequest(`/api/agent/accounts/${accountId}/active`, { method: "PATCH" });
};
var deleteAccount = async (accountId) => {
	await apiRequest(`/api/agent/accounts/${accountId}`, { method: "DELETE" });
};
var formatRupees = (amount) => `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
//#endregion
export { getMyEarnings as a, requestWithdrawal as c, getMyAccounts as i, setActiveAccount as l, deleteAccount as n, getMyReferralCodes as o, formatRupees as r, getMySoldPlans as s, addAccount as t };
