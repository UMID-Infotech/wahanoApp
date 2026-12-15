import { n as apiRequest } from "./api-BkJV_GZD.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/userService-CKHnbw2T.js
var getUsers = async () => {
	return (await apiRequest("/api/admin/users")).users;
};
var getUserById = async (_id) => {
	return (await apiRequest(`/api/admin/users/${encodeURIComponent(_id)}`)).user;
};
var updateUser = async (_id, input) => {
	return (await apiRequest(`/api/admin/users/${encodeURIComponent(_id)}`, {
		method: "PUT",
		body: input
	})).user;
};
var deleteUser = async (_id) => {
	await apiRequest(`/api/admin/users/${encodeURIComponent(_id)}`, { method: "DELETE" });
};
//#endregion
export { updateUser as i, getUserById as n, getUsers as r, deleteUser as t };
