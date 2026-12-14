import { r as __toESM } from "../_runtime.mjs";
import { n as apiRequest } from "./api-BpruqQzF.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { N as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/AuthContext-COTYEdBd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var loginRequest = async (email, password) => {
	return (await apiRequest("/api/auth/login", {
		method: "POST",
		body: {
			email,
			password
		}
	})).user;
};
var loginWithMobileRequest = async (phone, password) => {
	return (await apiRequest("/api/auth/login-mobile", {
		method: "POST",
		body: {
			phone,
			password
		}
	})).user;
};
var getCurrentUser = async () => {
	return (await apiRequest("/api/auth/me")).user;
};
var logoutRequest = async () => {
	await apiRequest("/api/auth/logout", { method: "POST" });
};
var AuthContext = (0, import_react.createContext)(null);
function AuthProvider({ children }) {
	const [user, setUser] = (0, import_react.useState)(null);
	const [status, setStatus] = (0, import_react.useState)("loading");
	(0, import_react.useEffect)(() => {
		let active = true;
		getCurrentUser().then((currentUser) => {
			if (!active) return;
			setUser(currentUser);
			setStatus("authenticated");
		}).catch(() => {
			if (!active) return;
			setUser(null);
			setStatus("unauthenticated");
		});
		return () => {
			active = false;
		};
	}, []);
	const login = (0, import_react.useCallback)(async (email, password) => {
		const loggedInUser = await loginRequest(email, password);
		setUser(loggedInUser);
		setStatus("authenticated");
		return loggedInUser;
	}, []);
	const loginWithMobile = (0, import_react.useCallback)(async (phone, password) => {
		const loggedInUser = await loginWithMobileRequest(phone, password);
		setUser(loggedInUser);
		setStatus("authenticated");
		return loggedInUser;
	}, []);
	const logout = (0, import_react.useCallback)(async () => {
		try {
			await logoutRequest();
		} catch (error) {
			console.error("Logout error:", error);
		} finally {
			setUser(null);
			setStatus("unauthenticated");
		}
	}, []);
	const value = (0, import_react.useMemo)(() => ({
		user,
		status,
		isAuthenticated: status === "authenticated",
		login,
		loginWithMobile,
		logout
	}), [
		user,
		status,
		login,
		loginWithMobile,
		logout
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value,
		children
	});
}
function useAuth() {
	const context = (0, import_react.useContext)(AuthContext);
	if (!context) throw new Error("useAuth must be used inside <AuthProvider>.");
	return context;
}
//#endregion
export { useAuth as n, AuthProvider as t };
