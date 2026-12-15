globalThis.__nitro_main__ = import.meta.url;
import { i as serve, r as NodeResponse } from "./_libs/h3-v2+rou3+srvx.mjs";
import { i as toEventHandler, n as defineHandler, o as HTTPError, r as defineLazyEventHandler, t as H3Core } from "./_libs/h3+rou3+srvx.mjs";
import { i as withoutTrailingSlash, n as joinURL, r as withLeadingSlash, t as decodePath } from "./_libs/ufo.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
//#region #nitro-vite-setup
function lazyService(loader) {
	let promise, mod;
	return { fetch(req) {
		if (mod) return mod.fetch(req);
		if (!promise) promise = loader().then((_mod) => mod = _mod.default || _mod);
		return promise.then((mod) => mod.fetch(req));
	} };
}
var services = { ["ssr"]: lazyService(() => import("./_ssr/ssr.mjs")) };
globalThis.__nitro_vite_envs__ = services;
//#endregion
//#region node_modules/nitro/dist/runtime/internal/route-rules.mjs
var headers = ((m) => function headersRouteRule(event) {
	for (const [key, value] of Object.entries(m.options || {})) event.res.headers.set(key, value);
});
//#endregion
//#region #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/apple-touch-icon.png": {
		"type": "image/png",
		"etag": "\"481c-wx4Eq7FC2qKkuBCkxrgSZrw9fkM\"",
		"mtime": "2026-12-15T07:45:20.434Z",
		"size": 18460,
		"path": "../public/apple-touch-icon.png"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"2ac5-ye1OdVGL0hW9/Ce3VQQfxl2Vu1A\"",
		"mtime": "2026-12-15T07:45:20.453Z",
		"size": 10949,
		"path": "../public/favicon.ico"
	},
	"/favicon.png": {
		"type": "image/png",
		"etag": "\"1ad11-bTmSlN7O8aG/0eJ/cruQez+aSag\"",
		"mtime": "2026-12-15T07:45:20.453Z",
		"size": 109841,
		"path": "../public/favicon.png"
	},
	"/favicon.svg": {
		"type": "image/svg+xml",
		"etag": "\"2532-P1u486agW3ymimJYHS3VvIiBLK8\"",
		"mtime": "2026-12-15T07:45:20.434Z",
		"size": 9522,
		"path": "../public/favicon.svg"
	},
	"/icons.svg": {
		"type": "image/svg+xml",
		"etag": "\"13a7-+Yl6wl4T3p6mAdLxrF2TU9++/No\"",
		"mtime": "2026-12-15T07:45:20.437Z",
		"size": 5031,
		"path": "../public/icons.svg"
	},
	"/robots.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"a0-CKGXSIe7TSsqDTmGm/nY1t/o5d0\"",
		"mtime": "2026-12-15T07:45:20.436Z",
		"size": 160,
		"path": "../public/robots.txt"
	},
	"/assets/AgentAccountsContent-B0uYxirZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d70-tvmposOJVkEDwGWWsAJcLUzsdH0\"",
		"mtime": "2026-12-15T07:45:12.964Z",
		"size": 7536,
		"path": "../public/assets/AgentAccountsContent-B0uYxirZ.js"
	},
	"/assets/AgentDashboardContent-YV6fMLBw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fc7-+5ZsdNExY2tGvvBAC1kY1uyyKDg\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 4039,
		"path": "../public/assets/AgentDashboardContent-YV6fMLBw.js"
	},
	"/assets/AgentEarningsContent-DiiY6gzb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10fb-to1Dc450DMJfZlCyYRmtzGA1Ea0\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 4347,
		"path": "../public/assets/AgentEarningsContent-DiiY6gzb.js"
	},
	"/assets/AgentEnquiriesContent--x0DkYoB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a7-/l7EPWuZNGVUBN+ic4QVrr7kSCE\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 423,
		"path": "../public/assets/AgentEnquiriesContent--x0DkYoB.js"
	},
	"/assets/AgentForm-D4a_ssPL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2588-kLvYLu3gR31cBRizwNxzv23EY1Q\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 9608,
		"path": "../public/assets/AgentForm-D4a_ssPL.js"
	},
	"/assets/AgentLayout-Dwurxvsm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"172b-h12z2wI73uVfvxrNj8BoKB3SSHQ\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 5931,
		"path": "../public/assets/AgentLayout-Dwurxvsm.js"
	},
	"/assets/AgentSoldPlansContent-CubC2eHT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5f-OdxQmA2lB8SCXTrhF9m5FOpnbzQ\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 2655,
		"path": "../public/assets/AgentSoldPlansContent-CubC2eHT.js"
	},
	"/assets/CouponForm-BYr2AAc3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"158d-v9ibpJmmSQtcS1ReoQESa/7aIEU\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 5517,
		"path": "../public/assets/CouponForm-BYr2AAc3.js"
	},
	"/assets/DriverLayout-DPmMPOf3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1073-mtwOA40EN2/VeG8wI8NQgdHhXWU\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 4211,
		"path": "../public/assets/DriverLayout-DPmMPOf3.js"
	},
	"/assets/EducationVideoForm-BUNJDTvR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24b5-B+uj9IGDXRCsHBkGutak3/CHQ6k\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 9397,
		"path": "../public/assets/EducationVideoForm-BUNJDTvR.js"
	},
	"/assets/EnquiriesContent-DTTCpgGo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2bf1-9nhCHpsby6IJyXNMHbNBe98h2BQ\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 11249,
		"path": "../public/assets/EnquiriesContent-DTTCpgGo.js"
	},
	"/assets/FaqForm-BG8xsXc7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1329-zadQLZpJg0V9PJelrM/bYausGJc\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 4905,
		"path": "../public/assets/FaqForm-BG8xsXc7.js"
	},
	"/assets/Match-D91REzKG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bdf9-Aw0Q0IH324EFuFBicRpHeE/aOuU\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 48633,
		"path": "../public/assets/Match-D91REzKG.js"
	},
	"/assets/SafarSurakshaFooter-B1-G40PA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2718-+ZcGoOeWNoxzGU/0FtbdGmu+JJw\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 10008,
		"path": "../public/assets/SafarSurakshaFooter-B1-G40PA.js"
	},
	"/assets/SafarSurakshaHeader-n8pdYoFG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b1-+eatqubyL32sSgsENKfVdAOT1/s\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 5297,
		"path": "../public/assets/SafarSurakshaHeader-n8pdYoFG.js"
	},
	"/assets/SafarSurakshaLanguageProvider-ILL9Rfxl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"169a-suo7c8B/4s9YXXaw4e6nMNYayCI\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 5786,
		"path": "../public/assets/SafarSurakshaLanguageProvider-ILL9Rfxl.js"
	},
	"/assets/SafarSurakshaPlanForm-Qa5Mgo6p.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4744-xr6HwIaF3XxQHzmvgw9V91LSRdE\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 18244,
		"path": "../public/assets/SafarSurakshaPlanForm-Qa5Mgo6p.js"
	},
	"/assets/_slug-CpVSY_L3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"28ae-2Oh8AWS/VrPcQGc0JUDE5TNkBaQ\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 10414,
		"path": "../public/assets/_slug-CpVSY_L3.js"
	},
	"/ChatGPT Image Aug 19, 2026 at 01_17_53 PM (1).png": {
		"type": "image/png",
		"etag": "\"a9ce5-XpzgX8w1zBQrxHBILtbudsW6FEo\"",
		"mtime": "2026-12-15T07:45:20.417Z",
		"size": 695525,
		"path": "../public/ChatGPT Image Aug 19, 2026 at 01_17_53 PM (1).png"
	},
	"/assets/_slug_.apply-9eQRLaQp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9799-hC3qU8f+KOGj/xfPvKF33g88CvA\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 38809,
		"path": "../public/assets/_slug_.apply-9eQRLaQp.js"
	},
	"/assets/about-Cic_vvEc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a89-GWx0/tSzJUy7M1KorTqhGvNwZX0\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 10889,
		"path": "../public/assets/about-Cic_vvEc.js"
	},
	"/assets/accounts-BGE9Z2TD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"126-981Te5G2DnzxNhSLrt6VuE9diS4\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 294,
		"path": "../public/assets/accounts-BGE9Z2TD.js"
	},
	"/assets/accounts-BYqhS69t.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-CRVuXgkrG4n2EbYAOTkSBNmkr5k\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 295,
		"path": "../public/assets/accounts-BYqhS69t.js"
	},
	"/assets/admin-10xqLyG1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"201d-XY4pcXEh54VCVGMkMF4UV2xJLjs\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 8221,
		"path": "../public/assets/admin-10xqLyG1.js"
	},
	"/assets/admin-CvaJxiaU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ad-WpPinnitTUhrqZQkcyW57R6prU4\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 173,
		"path": "../public/assets/admin-CvaJxiaU.js"
	},
	"/assets/agent-login-0V-SVZBx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"188c-QRbwfyJRP+WJlIHvLpaQN3EKONY\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 6284,
		"path": "../public/assets/agent-login-0V-SVZBx.js"
	},
	"/assets/agent-requests-BMInJatc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f62-k0lJB11h/rJYdxs1Ac8VJFgC+CY\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 8034,
		"path": "../public/assets/agent-requests-BMInJatc.js"
	},
	"/assets/agentPanelService-LhPmJe5O.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e0-NyypAsG9CSl1qScjQojvIQCw0sY\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 736,
		"path": "../public/assets/agentPanelService-LhPmJe5O.js"
	},
	"/assets/agentService-CxjojyYy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21b-IDLBu8cFbk1vxmXwATg2XwOUjJA\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 539,
		"path": "../public/assets/agentService-CxjojyYy.js"
	},
	"/assets/agents-BCMXaLa9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"25e5-KIVExARgVM+cy4DjC1pPo8MqtZo\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 9701,
		"path": "../public/assets/agents-BCMXaLa9.js"
	},
	"/assets/alert-dialog-DeCnocol.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"136a-Na06T+unxuXTQdmjl3m0c99YSfo\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 4970,
		"path": "../public/assets/alert-dialog-DeCnocol.js"
	},
	"/assets/arrow-left-BJ80s0We.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-MzJ2/seTy1Jr9W8cRKaq3UVvRBU\"",
		"mtime": "2026-12-15T07:45:12.968Z",
		"size": 165,
		"path": "../public/assets/arrow-left-BJ80s0We.js"
	},
	"/assets/arrow-right-DEt92_vj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-80CiAEqGetdsMNsaAAkH02lBmJE\"",
		"mtime": "2026-12-15T07:45:12.969Z",
		"size": 165,
		"path": "../public/assets/arrow-right-DEt92_vj.js"
	},
	"/assets/auth-QBRhj60h.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c4-jZ/PbZXsHaZXyAgQmevauKUJL5U\"",
		"mtime": "2026-12-15T07:45:12.969Z",
		"size": 452,
		"path": "../public/assets/auth-QBRhj60h.js"
	},
	"/assets/badge-BMYs02vp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ff-nTomgOEp99jQy6NczkGzSYwcZ2A\"",
		"mtime": "2026-12-15T07:45:12.969Z",
		"size": 767,
		"path": "../public/assets/badge-BMYs02vp.js"
	},
	"/assets/badge-check-DCnXeSQu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13c-HW+9dHGp3v0ig+Y2NWQ+aLt3tO0\"",
		"mtime": "2026-12-15T07:45:12.969Z",
		"size": 316,
		"path": "../public/assets/badge-check-DCnXeSQu.js"
	},
	"/assets/become-agent-BHkc8NJ4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"43fa-KdBpXewPXPu5JUbL03UkdeyvSAE\"",
		"mtime": "2026-12-15T07:45:12.969Z",
		"size": 17402,
		"path": "../public/assets/become-agent-BHkc8NJ4.js"
	},
	"/assets/building-2-BUvIvbhn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17f-IQ6OonQisola/2bINaOIIxv6rAQ\"",
		"mtime": "2026-12-15T07:45:12.969Z",
		"size": 383,
		"path": "../public/assets/building-2-BUvIvbhn.js"
	},
	"/assets/button-4aMoBGMr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cc2-GPjwNFADMztCJujOJaTbKGBqep4\"",
		"mtime": "2026-12-15T07:45:12.969Z",
		"size": 3266,
		"path": "../public/assets/button-4aMoBGMr.js"
	},
	"/assets/calendar-clock--bknUZnt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a-GL4QjlYbiW/nVLhd1hUjpvJpi9I\"",
		"mtime": "2026-12-15T07:45:12.969Z",
		"size": 378,
		"path": "../public/assets/calendar-clock--bknUZnt.js"
	},
	"/assets/card-C_ufkq-K.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"770-Zqe54fFmYGze1lumXIGST/JIIDc\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1904,
		"path": "../public/assets/card-C_ufkq-K.js"
	},
	"/assets/categories-rx-BpbCG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3e-E9fSSMUGbjnP91HWtilJZa8pAYM\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 3646,
		"path": "../public/assets/categories-rx-BpbCG.js"
	},
	"/assets/check-CMUWlbBh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-ubPw/p8fm43jQLFpd2FA0reEGW8\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 124,
		"path": "../public/assets/check-CMUWlbBh.js"
	},
	"/assets/chevron-down-BSX6YjEJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80-VXDX4wpR44z+fgn3FUoU4ZN2F70\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 128,
		"path": "../public/assets/chevron-down-BSX6YjEJ.js"
	},
	"/assets/circle-alert-1s1A09ZL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fa-DALFhyvgAHofHYR/xjHeQRoWLcg\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 250,
		"path": "../public/assets/circle-alert-1s1A09ZL.js"
	},
	"/assets/circle-check-CvfRVS05.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b2-J36J3VeeTZdUK0ey0P/9PX4bZHA\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 178,
		"path": "../public/assets/circle-check-CvfRVS05.js"
	},
	"/assets/circle-question-mark-B_or9MZv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-kdmi6oJ2qMmwLG22xkir66cux/4\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 248,
		"path": "../public/assets/circle-question-mark-B_or9MZv.js"
	},
	"/assets/clipboard-check-DQibERxN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"130-zX1ZF89geXA1jV777aXcuhlOQhk\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 304,
		"path": "../public/assets/clipboard-check-DQibERxN.js"
	},
	"/assets/coupon-usage-C9BsxvB1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13b4-1R90vlSLUDGrk1NCkPhpokACnzI\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 5044,
		"path": "../public/assets/coupon-usage-C9BsxvB1.js"
	},
	"/assets/couponService--01gthH7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d5-9q2CQvmE+0fmEBFcR8PKN0Ss9Qs\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 469,
		"path": "../public/assets/couponService--01gthH7.js"
	},
	"/assets/coupons-BThU_o4t.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11dd-AZ1zzvT9EFJA01mTZy98QNgxEwo\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 4573,
		"path": "../public/assets/coupons-BThU_o4t.js"
	},
	"/assets/createLucideIcon-DYXLr7lg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ab-ZXdfFDfCv40CSVKlO/UQ1fBzDaU\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1195,
		"path": "../public/assets/createLucideIcon-DYXLr7lg.js"
	},
	"/assets/dashboard-6HEDm9ZB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1174-lwDX9Ekcdr1CgMmCwUyK5kkOzEY\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 4468,
		"path": "../public/assets/dashboard-6HEDm9ZB.js"
	},
	"/assets/dashboard-BBBW9mRA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1366-N199sKY6qOsT1BbJo1DR3FY4b+s\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 4966,
		"path": "../public/assets/dashboard-BBBW9mRA.js"
	},
	"/assets/dashboard-Do3GATLT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-MdcvVJb1FN3wHAEP4W4IYmsp18Y\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 295,
		"path": "../public/assets/dashboard-Do3GATLT.js"
	},
	"/assets/dashboard-vH2rZhHF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"128-5M2uqsDK2xFvvLVj3M2F0kDRkT4\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 296,
		"path": "../public/assets/dashboard-vH2rZhHF.js"
	},
	"/assets/dist-CcZJuzdQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8008-jzlfUR8rmo7oyTnDAFVe1fS0rSQ\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 32776,
		"path": "../public/assets/dist-CcZJuzdQ.js"
	},
	"/assets/documents-wKZw4E8U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c5-gtIPCoIcU0MQoPdf6AJp/NfM7lY\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1989,
		"path": "../public/assets/documents-wKZw4E8U.js"
	},
	"/assets/driverDocumentService-COTNNHlH.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"765-Ijed43D4RMtACRZtXfTYjDUwsfY\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1893,
		"path": "../public/assets/driverDocumentService-COTNNHlH.js"
	},
	"/assets/driverRegistrationService-BvuIKAHg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"112-WV3UtvHDT6nJ+N1XuFQKzgBh3MA\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 274,
		"path": "../public/assets/driverRegistrationService-BvuIKAHg.js"
	},
	"/assets/driverService-5Rs0lJBn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd-fLF329AFGJv3heGulcxl9CsB/to\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 509,
		"path": "../public/assets/driverService-5Rs0lJBn.js"
	},
	"/assets/drivers-D9R962cD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10fa-PU8iRLXMi9wjBeAxcS7Upud09CY\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 4346,
		"path": "../public/assets/drivers-D9R962cD.js"
	},
	"/assets/dropdown-menu-C1-_0dBQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ec2e-mbYttLoO0S0Vivr9dFpX1vJGxO0\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 60462,
		"path": "../public/assets/dropdown-menu-C1-_0dBQ.js"
	},
	"/assets/earnings-BFZEE4Rt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"126-grsKo+KyaZ6tVBSIyWwRn+B1MR0\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 294,
		"path": "../public/assets/earnings-BFZEE4Rt.js"
	},
	"/assets/earnings-CvkZzqr5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-f0uHpARLrzW9F4TrzpUuRvQ6VxQ\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 295,
		"path": "../public/assets/earnings-CvkZzqr5.js"
	},
	"/assets/edit-BY_9f-YP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7b0-hJ0IXdys7fe1d7jf1KbHaxFk4c4\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1968,
		"path": "../public/assets/edit-BY_9f-YP.js"
	},
	"/assets/edit-BYr5t_-I.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1e2a-TIgDtS0CQhZjiEB4uajTeD7/n0Y\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 7722,
		"path": "../public/assets/edit-BYr5t_-I.js"
	},
	"/assets/edit-CSihycur.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7b7-i0TlyLyUVH7hJpzDLiGV/XBw1Fo\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1975,
		"path": "../public/assets/edit-CSihycur.js"
	},
	"/assets/edit-DnSFnuVN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"707-tvIN75AD0k4TmFl9x578r/QQN2s\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1799,
		"path": "../public/assets/edit-DnSFnuVN.js"
	},
	"/assets/edit-oc3Q2FmN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"737-JpnVTcUdlwbHF95lqFJbbPmo6+o\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1847,
		"path": "../public/assets/edit-oc3Q2FmN.js"
	},
	"/assets/edit-wmxPyR86.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6f9-6DPYvxKiXWO1WRtIo1tSKNj1P/0\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1785,
		"path": "../public/assets/edit-wmxPyR86.js"
	},
	"/assets/education-C4ajpYx5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129e-UMWOf9Aq+3vyx/GQB+GkOAWZ9JE\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 4766,
		"path": "../public/assets/education-C4ajpYx5.js"
	},
	"/assets/educationService-DMv9cTy6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b0-JxDKGVix6gPt5ljvIbWflTJNbME\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 688,
		"path": "../public/assets/educationService-DMv9cTy6.js"
	},
	"/assets/enquiries-Ccf-8ZU9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-AB+te/6GwSgblJyeuL2aTHWRTJM\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 295,
		"path": "../public/assets/enquiries-Ccf-8ZU9.js"
	},
	"/assets/enquiries-DYqPQgR-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c8-8tSRDgctHAM/0OUF08LFVp7WgK4\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 456,
		"path": "../public/assets/enquiries-DYqPQgR-.js"
	},
	"/assets/enquiries-ifQra4eD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"128-fGkkTHwgYBD1HONsGsTZYVMCXsc\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 296,
		"path": "../public/assets/enquiries-ifQra4eD.js"
	},
	"/assets/enquiryService-C2_U9LYG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f0-a2tiC54aiXAuBAgfPIjw6QjIfQo\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1008,
		"path": "../public/assets/enquiryService-C2_U9LYG.js"
	},
	"/assets/external-link-DLZ5FfsR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fb-46fiQpDF8YVdzTd8euF89hWbPz4\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 251,
		"path": "../public/assets/external-link-DLZ5FfsR.js"
	},
	"/assets/eye-CXxtzH04.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"279-Pfg9k+Iq6kEskdL7ifZ+ic3Nqv8\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 633,
		"path": "../public/assets/eye-CXxtzH04.js"
	},
	"/assets/faqService-2RYKRuYf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"222-t53EAjWwUpUEMPSuktnEU8RYCvM\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 546,
		"path": "../public/assets/faqService-2RYKRuYf.js"
	},
	"/assets/faqs-DJiQ6Piq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1b63-2PwKQtF0XfYKK3s/nkjEqxyKKBY\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 7011,
		"path": "../public/assets/faqs-DJiQ6Piq.js"
	},
	"/assets/headset-D-x_xex5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12a-VLs0TD9sgBDH12netqoIc98sWl0\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 298,
		"path": "../public/assets/headset-D-x_xex5.js"
	},
	"/assets/image-plus-CwRjcqDw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16b-JtKXRIBiUBA5huWYKuGhc+YK6c4\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 363,
		"path": "../public/assets/image-plus-CwRjcqDw.js"
	},
	"/assets/index-CQDvwas7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4684a-cg0wj+bX8op5B3HEfE6LTr1+GeY\"",
		"mtime": "2026-12-15T07:45:12.960Z",
		"size": 288842,
		"path": "../public/assets/index-CQDvwas7.js"
	},
	"/assets/indiaStatesCities-y3534UGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1774-6Buc13YlrBcKZnwG2366qJyKzHg\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 6004,
		"path": "../public/assets/indiaStatesCities-y3534UGx.js"
	},
	"/assets/indian-rupee-bEMLYosI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"123-eHWrxMN3EP13/vC09rhuHuNlzmU\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 291,
		"path": "../public/assets/indian-rupee-bEMLYosI.js"
	},
	"/assets/info-CJkX1ma_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cc-GRdYaJlbGJhHlCbQ/hPmvvY/PAw\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 204,
		"path": "../public/assets/info-CJkX1ma_.js"
	},
	"/assets/input-iAarwZtC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26d-qIg7LE9FQhgHA/q4fZjAr/laU1E\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 621,
		"path": "../public/assets/input-iAarwZtC.js"
	},
	"/assets/jsx-runtime-CFD9_TfC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20ee-nxGoyVMvPBb0Z+EQGjS+eZtyiWE\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 8430,
		"path": "../public/assets/jsx-runtime-CFD9_TfC.js"
	},
	"/assets/label-BFnPHGLB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"404-e6pzGmzAGSBcO1auEhKRD1K/RQ8\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1028,
		"path": "../public/assets/label-BFnPHGLB.js"
	},
	"/assets/link-sjYHJGYI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5925-Xq7gdnUtyu6u9voHd2A+D/wnibE\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 22821,
		"path": "../public/assets/link-sjYHJGYI.js"
	},
	"/assets/login-BfBW20ZB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"93d-w+7xEU1EsCx03l/FbNRtOhe4Ylk\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 2365,
		"path": "../public/assets/login-BfBW20ZB.js"
	},
	"/assets/mail-C1GUw6BU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-Z2Gc8mRnWMz5XtLd3EErNwP6rfQ\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 213,
		"path": "../public/assets/mail-C1GUw6BU.js"
	},
	"/assets/message-square-text-BoS2TnkA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-4znDZSeERIwqhAcVcbN7O8StIrg\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 346,
		"path": "../public/assets/message-square-text-BoS2TnkA.js"
	},
	"/assets/new-BIwrVSka.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"535-suonJCPw4t6c3092OjszbOx2Zhg\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1333,
		"path": "../public/assets/new-BIwrVSka.js"
	},
	"/assets/new-D1Pqq9rj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42f-iyQsnSXzCwfcnDOTVx9CQDvo0XI\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1071,
		"path": "../public/assets/new-D1Pqq9rj.js"
	},
	"/assets/new-TSRL8rT1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4b3-ZNI2YQKAdKIIR56fCWsmkI2wWFs\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1203,
		"path": "../public/assets/new-TSRL8rT1.js"
	},
	"/assets/new-CsLPgU4J.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"459-AkJqd2GdOeQEuD1Wemk7ipJHQOA\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1113,
		"path": "../public/assets/new-CsLPgU4J.js"
	},
	"/assets/new-_hfn0uAp2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e1-8vA2LS3kp0wd88FhJRoaW+WCZKw\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 1249,
		"path": "../public/assets/new-_hfn0uAp2.js"
	},
	"/assets/pencil-C0qpxEi4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"114-CLOvHMkCSJ83cMaVWTsJFyc5EiA\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 276,
		"path": "../public/assets/pencil-C0qpxEi4.js"
	},
	"/assets/phone-CEDSqNDN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"142-BQF/yPz40+H6inXunL3LDsFv/wo\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 322,
		"path": "../public/assets/phone-CEDSqNDN.js"
	},
	"/assets/phone-call-BMxCDRSm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a7-SxApbWOiJhV7AyOMRDSNdfrAuHk\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 423,
		"path": "../public/assets/phone-call-BMxCDRSm.js"
	},
	"/assets/plans-CaZIy8Pl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"caf-CKDs4gLwXI8e9mMXfAOfdIPfGdA\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 3247,
		"path": "../public/assets/plans-CaZIy8Pl.js"
	},
	"/assets/plus-Ct_wQb_i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"99-F5iGGSqoCzqZFxA7a8bh7hLSeYE\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 153,
		"path": "../public/assets/plus-Ct_wQb_i.js"
	},
	"/assets/profile-C0iRxagc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c93-REWcj69Stf8ndt7UmptxaNpe+q0\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 3219,
		"path": "../public/assets/profile-C0iRxagc.js"
	},
	"/assets/privacy-policy-Di6dDXK7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6ffe-rU88zcF/2/Iwm74hwniwWENJiCw\"",
		"mtime": "2026-12-15T07:45:12.970Z",
		"size": 28670,
		"path": "../public/assets/privacy-policy-Di6dDXK7.js"
	},
	"/assets/react-dom-B7QfK7fM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dda-oo6qGDw0iFSFegJgZXq/KapN7vs\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 3546,
		"path": "../public/assets/react-dom-B7QfK7fM.js"
	},
	"/assets/safarSurakshaPlanService-BAKLP2TQ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f7-nFnyMb6Cj7DLwx9YjsFBvTf97qk\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 1015,
		"path": "../public/assets/safarSurakshaPlanService-BAKLP2TQ.js"
	},
	"/assets/serviceMaster-BdnA3YgP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"353-yDK5zSBymlZeYhx3gLULEXAWVIU\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 851,
		"path": "../public/assets/serviceMaster-BdnA3YgP.js"
	},
	"/assets/sheet-UbnqLgWx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c6-IKZcto2jMvIpVThznY7KY0BaQ1g\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 2502,
		"path": "../public/assets/sheet-UbnqLgWx.js"
	},
	"/assets/shield-check-BNZL_jwi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"140-gn6NYrpwhIG+NqQSWfCGftJvXeU\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 320,
		"path": "../public/assets/shield-check-BNZL_jwi.js"
	},
	"/assets/skeleton-B-ngFBNZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"df-6LpwrsSfbYJiRretAIZKAKRX3/E\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 223,
		"path": "../public/assets/skeleton-B-ngFBNZ.js"
	},
	"/assets/sliders-horizontal-DudftzZF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a8-ruXhMPD/5n1i50ivl3HxB24ksxI\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 424,
		"path": "../public/assets/sliders-horizontal-DudftzZF.js"
	},
	"/assets/sold-plans-CKMMyv9m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"128-5MiNfZvsPMl+bdp0rMsh/61Gs50\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 296,
		"path": "../public/assets/sold-plans-CKMMyv9m.js"
	},
	"/assets/sold-plans-D9KeNtE_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127-w8lIBG083y9TvrNDEYxjNjVZa9A\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 295,
		"path": "../public/assets/sold-plans-D9KeNtE_.js"
	},
	"/assets/table-CSC491M4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"677-VkwtP7yG6yz62vB6OLqc0WGNlto\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 1655,
		"path": "../public/assets/table-CSC491M4.js"
	},
	"/assets/styles-CWMpPuSo.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"13249-OJJHAmmZVTcJmQb7jQOOsONIVUs\"",
		"mtime": "2026-12-15T07:45:12.973Z",
		"size": 78409,
		"path": "../public/assets/styles-CWMpPuSo.css"
	},
	"/assets/textarea-DRnzlJvU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"207-oUwaMo9Bu/InwVj6zfh/E0zVHj8\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 519,
		"path": "../public/assets/textarea-DRnzlJvU.js"
	},
	"/assets/ticket-B9PvV6iZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a3-kX6q2ckNp8W2/Lj9aSq3iSMZh4I\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 675,
		"path": "../public/assets/ticket-B9PvV6iZ.js"
	},
	"/assets/trash-2-BhyaS_MC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-0Hog1bRrP5GFxssUyQ8LbK8/968\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 328,
		"path": "../public/assets/trash-2-BhyaS_MC.js"
	},
	"/assets/upload-Duioumem.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10a5-CC/6ulwKngUHwIRH2hoTKt8g5KE\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 4261,
		"path": "../public/assets/upload-Duioumem.js"
	},
	"/assets/useAbout-JP1ZyS8K.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2b-3Zp//YtDn0lOFYUhTmIOUh1Zs9c\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 3627,
		"path": "../public/assets/useAbout-JP1ZyS8K.js"
	},
	"/assets/useEducationCategories-i7ILpeyO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1288-B69R5gw8IxBLLY1EYLw+MFrwq7w\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 4744,
		"path": "../public/assets/useEducationCategories-i7ILpeyO.js"
	},
	"/assets/useMatch-CMR0R8t7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4a1-lT6rK2ByNwzZ3X5j+EzWZhC/r0Q\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 1185,
		"path": "../public/assets/useMatch-CMR0R8t7.js"
	},
	"/assets/useQuery-BXvsC-QU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"224f-mXWgvGqPUFSJGYUIJ/ir87PYvnw\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 8783,
		"path": "../public/assets/useQuery-BXvsC-QU.js"
	},
	"/assets/useRouter-CmLn4oke.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b2-1rs86fiQ0VUrfSq8IlvjUACVhI8\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 690,
		"path": "../public/assets/useRouter-CmLn4oke.js"
	},
	"/assets/user-CK9CjMi6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c4-gq1YufETMU/7CU9NttbI36noZpk\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 196,
		"path": "../public/assets/user-CK9CjMi6.js"
	},
	"/assets/userService-BI4BUjJU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"175-Ho8Nq0jvXEuFmOlQrwjHmLgCW8E\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 373,
		"path": "../public/assets/userService-BI4BUjJU.js"
	},
	"/assets/users-BaCCyb1P.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f29-8/5OS/FFwS6YSaAg+guBrmg6QJg\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 7977,
		"path": "../public/assets/users-BaCCyb1P.js"
	},
	"/assets/users-D8LgAy9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"132-T9EdzsZanSOlFIrDuQQdrEQSWJM\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 306,
		"path": "../public/assets/users-D8LgAy9T.js"
	},
	"/assets/utils-C_Ja9UBE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"697f-e33YoL44cReQGqJIVWpkHCW+/AA\"",
		"mtime": "2026-12-15T07:45:12.972Z",
		"size": 27007,
		"path": "../public/assets/utils-C_Ja9UBE.js"
	},
	"/assets/video-ct49Vbun.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-gl0jKuIZQq4EsLPlWEn6krDWcrY\"",
		"mtime": "2026-12-15T07:45:12.973Z",
		"size": 248,
		"path": "../public/assets/video-ct49Vbun.js"
	},
	"/assets/view-FmN92mrt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"63a-SD4KCd7liqANzd90ein+NyjNwlg\"",
		"mtime": "2026-12-15T07:45:12.973Z",
		"size": 1594,
		"path": "../public/assets/view-FmN92mrt.js"
	},
	"/assets/wahano-safar-suraksha-BuV75F9k.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d23a-ZTkK2Ji/aZ+p6e27Z/B6uc17I4k\"",
		"mtime": "2026-12-15T07:45:12.973Z",
		"size": 53818,
		"path": "../public/assets/wahano-safar-suraksha-BuV75F9k.js"
	},
	"/assets/wahano-safar-suraksha-plans-qImaD0i6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1789-QGoR6DEYJiOnEIlTiOS2BUcvJ2A\"",
		"mtime": "2026-12-15T07:45:12.973Z",
		"size": 6025,
		"path": "../public/assets/wahano-safar-suraksha-plans-qImaD0i6.js"
	},
	"/assets/withdraw-requests-D-kNaeXl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d88-ulUozLV3Ot0rq7lOEOlCjIriaBM\"",
		"mtime": "2026-12-15T07:45:12.973Z",
		"size": 7560,
		"path": "../public/assets/withdraw-requests-D-kNaeXl.js"
	},
	"/assets/x-C8KfLpuG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a-cEASlw4mm4raLLKkjJZ6V05LYrE\"",
		"mtime": "2026-12-15T07:45:12.973Z",
		"size": 154,
		"path": "../public/assets/x-C8KfLpuG.js"
	},
	"/fonts/inter-latin-wght-normal.woff2": {
		"type": "font/woff2",
		"etag": "\"bc80-8R1ym7Ck2DUNLqPQ/AYs9u8tUpg\"",
		"mtime": "2026-12-15T07:45:20.410Z",
		"size": 48256,
		"path": "../public/fonts/inter-latin-wght-normal.woff2"
	},
	"/fonts/manrope-latin-wght-normal.woff2": {
		"type": "font/woff2",
		"etag": "\"6104-tClRAUxeyhJ0nYekcGyvItxP4IE\"",
		"mtime": "2026-12-15T07:45:20.411Z",
		"size": 24836,
		"path": "../public/fonts/manrope-latin-wght-normal.woff2"
	},
	"/images/wahano-logo.jpeg": {
		"type": "image/jpeg",
		"etag": "\"f887-9OcqCsttKHEVSuRoaBCvyNnmJCM\"",
		"mtime": "2026-12-15T07:45:20.410Z",
		"size": 63623,
		"path": "../public/images/wahano-logo.jpeg"
	},
	"/logo/favicon.png": {
		"type": "image/png",
		"etag": "\"1ae59-wo+CZ7gztHIMJVOwpSRJ2/OUEOY\"",
		"mtime": "2026-12-15T07:45:20.410Z",
		"size": 110169,
		"path": "../public/logo/favicon.png"
	},
	"/logo/logo-wahano.png": {
		"type": "image/png",
		"etag": "\"1f04b-xnDblVSCM//oUXnp6MrWLPSZ7WY\"",
		"mtime": "2026-12-15T07:45:20.412Z",
		"size": 127051,
		"path": "../public/logo/logo-wahano.png"
	},
	"/logo/vahano-logo.png": {
		"type": "image/png",
		"etag": "\"7b8c1-6ZzbeREHqnK+nAx+63BiAvtlfCY\"",
		"mtime": "2026-12-15T07:45:20.414Z",
		"size": 506049,
		"path": "../public/logo/vahano-logo.png"
	},
	"/images/hero/logo-wahano.jpeg": {
		"type": "image/jpeg",
		"etag": "\"d228-myaTQfd9knnkf3SpCbJYE0z5dHU\"",
		"mtime": "2026-12-15T07:45:20.417Z",
		"size": 53800,
		"path": "../public/images/hero/logo-wahano.jpeg"
	},
	"/images/hero/vahano-hero-cab.webp": {
		"type": "image/webp",
		"etag": "\"1e754-rzMfxcuVBxX0zpG+J6jwBNqCdgc\"",
		"mtime": "2026-12-15T07:45:20.411Z",
		"size": 124756,
		"path": "../public/images/hero/vahano-hero-cab.webp"
	},
	"/images/sections/night-road-light-trail.webp": {
		"type": "image/webp",
		"etag": "\"6b2a-mZ+Yq5JuSNMRbYIdQPmBaYNX5rU\"",
		"mtime": "2026-12-15T07:45:20.410Z",
		"size": 27434,
		"path": "../public/images/sections/night-road-light-trail.webp"
	},
	"/images/vehicles/hatchback.webp": {
		"type": "image/webp",
		"etag": "\"8a94-1j/ESlpiHJaIjiXbZiIFxLIj0l8\"",
		"mtime": "2026-12-15T07:45:20.415Z",
		"size": 35476,
		"path": "../public/images/vehicles/hatchback.webp"
	},
	"/images/vehicles/sedan.webp": {
		"type": "image/webp",
		"etag": "\"7dc0-zNi7kqHNWxU5bFKd5XHAwZNwW1M\"",
		"mtime": "2026-12-15T07:45:20.454Z",
		"size": 32192,
		"path": "../public/images/vehicles/sedan.webp"
	},
	"/images/vehicles/suv.webp": {
		"type": "image/webp",
		"etag": "\"9d34-OaIY+aLyqOKyuiDHEHFxRMQBcmk\"",
		"mtime": "2026-12-15T07:45:20.410Z",
		"size": 40244,
		"path": "../public/images/vehicles/suv.webp"
	},
	"/images/vehicles/tempo.webp": {
		"type": "image/webp",
		"etag": "\"a3c2-YKyIf2DN8OqXR1aVgh7ns3ifpiA\"",
		"mtime": "2026-12-15T07:45:20.414Z",
		"size": 41922,
		"path": "../public/images/vehicles/tempo.webp"
	},
	"/safar-suraksha/images/hero/hero-background.png": {
		"type": "image/png",
		"etag": "\"1eb8c4-STXZ/Sxg78sjQxdcBNSm+dDhosY\"",
		"mtime": "2026-12-15T07:45:20.473Z",
		"size": 2013380,
		"path": "../public/safar-suraksha/images/hero/hero-background.png"
	},
	"/safar-suraksha/images/plans/ChatGPT Image Sep 23, 2026, 07_20_08 PM.png": {
		"type": "image/png",
		"etag": "\"1d65ea-JrU2nORIc+UofsD6qsvJR5mPX08\"",
		"mtime": "2026-12-15T07:45:20.457Z",
		"size": 1926634,
		"path": "../public/safar-suraksha/images/plans/ChatGPT Image Sep 23, 2026, 07_20_08 PM.png"
	},
	"/safar-suraksha/images/plans/plan-hero.png": {
		"type": "image/png",
		"etag": "\"25a97c-q2MMB6pddW500rFLIzm4aOFdJ2c\"",
		"mtime": "2026-12-15T07:45:20.469Z",
		"size": 2468220,
		"path": "../public/safar-suraksha/images/plans/plan-hero.png"
	}
};
//#endregion
//#region #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path));
}
//#endregion
//#region #nitro/virtual/public-assets
var publicAssetBases = {};
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var EncodingMap = {
	gzip: ".gz",
	br: ".br",
	zstd: ".zst"
};
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	let id = decodePath(withLeadingSlash(withoutTrailingSlash(event.url.pathname)));
	let asset;
	const encodings = [...(event.req.headers.get("accept-encoding") || "").split(",").map((e) => EncodingMap[e.trim()]).filter(Boolean).sort(), ""];
	for (const encoding of encodings) for (const _id of [id + encoding, joinURL(id, "index.html" + encoding)]) {
		const _asset = getAsset(_id);
		if (_asset) {
			asset = _asset;
			id = _id;
			break;
		}
	}
	if (!asset) {
		if (isPublicAssetURL(id)) {
			event.res.headers.delete("Cache-Control");
			throw new HTTPError({ status: 404 });
		}
		return;
	}
	if (encodings.length > 1) event.res.headers.append("Vary", "Accept-Encoding");
	if (event.req.headers.get("if-none-match") === asset.etag) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	const ifModifiedSinceH = event.req.headers.get("if-modified-since");
	const mtimeDate = new Date(asset.mtime);
	if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	return readAsset(id);
});
//#endregion
//#region #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = [{
		name: "headers",
		route: "/assets/**",
		handler: headers,
		options: { "cache-control": "public, max-age=31536000, immutable" }
	}];
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1) || "/";
		let s = p.split("/");
		if (s.length > 1) {
			if (s[1] === "assets") r.unshift({
				data: $0,
				params: { "_": s.slice(2).join("/") }
			});
		}
		return r;
	};
})();
var _lazy_MVQ_Fk = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_MVQ_Fk
	};
	return ((_m, p) => {
		return {
			data,
			params: { "_": p.slice(1) }
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = new Headers(unhandled ? {} : error.headers);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
//#endregion
//#region #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
//#endregion
//#region #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => findRoute(event.req.method, event.url.pathname);
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~getMiddleware"] = (event, route) => {
		const pathname = event.url.pathname;
		const method = event.req.method;
		const middleware = [];
		const routeRules = getRouteRules(method, pathname);
		event.context.routeRules = routeRules?.routeRules;
		if (routeRules?.routeRuleMiddleware.length) middleware.push(...routeRules.routeRuleMiddleware);
		middleware.push(...h3App["~middleware"]);
		if (route?.data?.middleware?.length) middleware.push(...route.data.middleware);
		return middleware;
	};
	return h3App;
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function getRouteRules(method, pathname) {
	const m = findRouteRules(method, pathname);
	if (!m?.length) return { routeRuleMiddleware: [] };
	const routeRules = {};
	for (const layer of m) for (const rule of layer.data) {
		const currentRule = routeRules[rule.name];
		if (currentRule) {
			if (rule.options === false) {
				delete routeRules[rule.name];
				continue;
			}
			if (typeof currentRule.options === "object" && typeof rule.options === "object") currentRule.options = {
				...currentRule.options,
				...rule.options
			};
			else currentRule.options = rule.options;
			currentRule.route = rule.route;
			currentRule.params = {
				...currentRule.params,
				...layer.params
			};
		} else if (rule.options !== false) routeRules[rule.name] = {
			...rule,
			params: layer.params
		};
	}
	const middleware = [];
	const orderedRules = Object.values(routeRules).sort((a, b) => (a.handler?.order || 0) - (b.handler?.order || 0));
	for (const rule of orderedRules) {
		if (rule.options === false || !rule.handler) continue;
		middleware.push(rule.handler(rule));
	}
	return {
		routeRules,
		routeRuleMiddleware: middleware
	};
}
//#endregion
//#region node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
//#endregion
//#region #nitro/virtual/tracing
var tracingSrvxPlugins = [];
//#endregion
//#region node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var _parsedPort = Number.parseInt(process.env.NITRO_PORT ?? process.env.PORT ?? "");
var port = Number.isNaN(_parsedPort) ? 3e3 : _parsedPort;
var host = process.env.NITRO_HOST || process.env.HOST;
var cert = process.env.NITRO_SSL_CERT;
var key = process.env.NITRO_SSL_KEY;
var nitroApp = useNitroApp();
serve({
	port,
	hostname: host,
	tls: cert && key ? {
		cert,
		key
	} : void 0,
	fetch: nitroApp.fetch,
	plugins: [...tracingSrvxPlugins]
});
trapUnhandledErrors();
var node_server_default = {};
//#endregion
export { node_server_default as default };
