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
	"/assets/AdminControls-OSW-oaDa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"969-j/Kq8WlIN1vh0n5sX16JKzoGyak\"",
		"mtime": "2026-12-17T08:36:28.953Z",
		"size": 2409,
		"path": "../public/assets/AdminControls-OSW-oaDa.js"
	},
	"/assets/AgentAccountsContent-BIo2pP1r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d70-zzjiqsyEHQXhe8AaEiMwGj2AWFs\"",
		"mtime": "2026-12-17T08:36:28.953Z",
		"size": 7536,
		"path": "../public/assets/AgentAccountsContent-BIo2pP1r.js"
	},
	"/assets/AgentDashboardContent-CciL_HKa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10c4-ztVc0pFSF0FycLpujVDLeBWVAOA\"",
		"mtime": "2026-12-17T08:36:28.953Z",
		"size": 4292,
		"path": "../public/assets/AgentDashboardContent-CciL_HKa.js"
	},
	"/assets/AgentEarningsContent-BLtwjR3g.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13e0-jelQ7jqPzTNXq06bCy9/sjlCPFo\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 5088,
		"path": "../public/assets/AgentEarningsContent-BLtwjR3g.js"
	},
	"/assets/AgentForm-DjqJ2p2i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24fe-qhn9/BTunhACNAdK2gZAgYtP6bo\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 9470,
		"path": "../public/assets/AgentForm-DjqJ2p2i.js"
	},
	"/assets/AgentLayout-zoN0ZiRE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16c6-zQJpg+yK0gtx+DtApTV0RS97Plc\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 5830,
		"path": "../public/assets/AgentLayout-zoN0ZiRE.js"
	},
	"/assets/AgentSoldPlansContent-mNfhISwJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"add-nNnNLzw83F9Hz7l4iPDynkNnxcM\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 2781,
		"path": "../public/assets/AgentSoldPlansContent-mNfhISwJ.js"
	},
	"/assets/CouponForm-BaZpzEid.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2006-nU4ljnRCUm6icLAxXvT3nAlk+1o\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 8198,
		"path": "../public/assets/CouponForm-BaZpzEid.js"
	},
	"/assets/DriverLayout-hUFtrvnU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"116a-EwgHrQeKOYVbdo/6urs3X1R0Lp8\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 4458,
		"path": "../public/assets/DriverLayout-hUFtrvnU.js"
	},
	"/assets/EducationVideoForm-Dumc-8d6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"24b5-XyeBicxi7oJsCqHmmK53icjRsMw\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 9397,
		"path": "../public/assets/EducationVideoForm-Dumc-8d6.js"
	},
	"/assets/EnquiriesContent-JZis72Ny.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2843-7SMS/Bo5DWQQ9JhTm4JL7WFrQ8c\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 10307,
		"path": "../public/assets/EnquiriesContent-JZis72Ny.js"
	},
	"/assets/FaqForm-C5S-zo8z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1352-LWj4N5sF5dZvSsFf5zAkToFGcAc\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 4946,
		"path": "../public/assets/FaqForm-C5S-zo8z.js"
	},
	"/assets/Match-D91REzKG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"bdf9-Aw0Q0IH324EFuFBicRpHeE/aOuU\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 48633,
		"path": "../public/assets/Match-D91REzKG.js"
	},
	"/assets/PartnerDirectory-CPpMUix5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2ae8-kSA+/448qWJGXs5v49ehEe7eq5U\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 10984,
		"path": "../public/assets/PartnerDirectory-CPpMUix5.js"
	},
	"/assets/PartnerReport-q7vkHnth.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21f4-kdrkZ/e8doohBth+4snboRjOQns\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 8692,
		"path": "../public/assets/PartnerReport-q7vkHnth.js"
	},
	"/assets/PeriodPicker-Co6JFuBA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5f6-jGtASeaT3rFHQ+X5fn1UwmXY4KE\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 1526,
		"path": "../public/assets/PeriodPicker-Co6JFuBA.js"
	},
	"/assets/PrivateRoute-DxYQvSQx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2cb-Ixj0wStpZ8fFy55z78o6ea6BSrQ\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 715,
		"path": "../public/assets/PrivateRoute-DxYQvSQx.js"
	},
	"/assets/ReviewPrices-1OuRKRJr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15f4-auDlaE4G8QK8vlNQQ0iZyntkvpY\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 5620,
		"path": "../public/assets/ReviewPrices-1OuRKRJr.js"
	},
	"/assets/Reviews-anskgpER.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"334a-IPkl4E2yKXVlMluR17VD5BEbA38\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 13130,
		"path": "../public/assets/Reviews-anskgpER.js"
	},
	"/assets/SafarSurakshaBottomNav-Cl-9hVNz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"102c-w/u+cwuLsMEaC94MmqK71kxvh+Y\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 4140,
		"path": "../public/assets/SafarSurakshaBottomNav-Cl-9hVNz.js"
	},
	"/assets/SafarSurakshaHeader-BPFkl9vl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b1-qy9uDf1JjTo54OHuWMRpfmr1en8\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 5297,
		"path": "../public/assets/SafarSurakshaHeader-BPFkl9vl.js"
	},
	"/assets/SafarSurakshaLanguageProvider-Cjak06HJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"584-3vQgNE5EPotjmAZfHJMx/yL5lvw\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 1412,
		"path": "../public/assets/SafarSurakshaLanguageProvider-Cjak06HJ.js"
	},
	"/assets/SafarSurakshaPlanForm-D8LKBrdk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"490f-sicF9czm4sJRzx+TwM+PRiAQNAk\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 18703,
		"path": "../public/assets/SafarSurakshaPlanForm-D8LKBrdk.js"
	},
	"/assets/ServiceContent-8YPyeY6z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"374e-I2fh0dqGMkvx4US8GICJnK0hae8\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 14158,
		"path": "../public/assets/ServiceContent-8YPyeY6z.js"
	},
	"/assets/ServiceSelect-t_B-qkAR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"248-zi/Q25N//m+BLkb4LHcrOGsSOF4\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 584,
		"path": "../public/assets/ServiceSelect-t_B-qkAR.js"
	},
	"/assets/VerificationDetails-DYJDtOAB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"872-Y+OvU18Jl/vCH/BRgrZcCwMhu9c\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 2162,
		"path": "../public/assets/VerificationDetails-DYJDtOAB.js"
	},
	"/assets/Wallet-B0XlB4A8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"25da-x+jiQZuzaGhU/yfwXhfj/lkFkZc\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 9690,
		"path": "../public/assets/Wallet-B0XlB4A8.js"
	},
	"/assets/WebsiteEditor-Kcu-xJTe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b44-e4JkeMv3bkuLw9wBE4cytcBOpyQ\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 11076,
		"path": "../public/assets/WebsiteEditor-Kcu-xJTe.js"
	},
	"/assets/_slug-DVqdaLTf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29f8-cr32SXYQ8Kp+V+pgfFdSTCf8WSg\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 10744,
		"path": "../public/assets/_slug-DVqdaLTf.js"
	},
	"/assets/_slug_.apply-CuPfEmXv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9699-dIq2CW4SuGpCaWKaLsOFzeUjT1k\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 38553,
		"path": "../public/assets/_slug_.apply-CuPfEmXv.js"
	},
	"/assets/about-D4gUvwZJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a89-qpBRBVRz/3spphTpsHOQjFyRw6k\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 10889,
		"path": "../public/assets/about-D4gUvwZJ.js"
	},
	"/assets/accessFormat-BO76tk5Y.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b8-J/IXMoixulmmr5YUj6Tbg8n2xwQ\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 184,
		"path": "../public/assets/accessFormat-BO76tk5Y.js"
	},
	"/assets/accounts-B-nTeToo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-6oiQdzx4roae3cmjz1g16g8VTX0\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 301,
		"path": "../public/assets/accounts-B-nTeToo.js"
	},
	"/assets/accounts-B7rhA1Ew.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12c-qr/+gOwPzFng/RiOR0rGdT3QbmA\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 300,
		"path": "../public/assets/accounts-B7rhA1Ew.js"
	},
	"/assets/admin-978MtRKI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ad-fn9AQt9TTZZ+HeIRZvqcgRY9z1Q\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 173,
		"path": "../public/assets/admin-978MtRKI.js"
	},
	"/assets/admin-DMT7eX9K.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2a41-KnRw7nsp4Drp3C+UZqrs/j8MuNA\"",
		"mtime": "2026-12-17T08:36:28.954Z",
		"size": 10817,
		"path": "../public/assets/admin-DMT7eX9K.js"
	},
	"/assets/agent-login-DNbLELy_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"189e-MK/gGiss6pMkAwqK3tSbEP7u7pQ\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 6302,
		"path": "../public/assets/agent-login-DNbLELy_.js"
	},
	"/assets/agent-requests-jFJN6bpK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd6-008MNUXVyOvsetTYPNq0a+8dULs\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 8150,
		"path": "../public/assets/agent-requests-jFJN6bpK.js"
	},
	"/assets/agentPanelService-txCPd_ZM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2e0-p3ul6+dlBMHAnric3OAjPyhFF1Y\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 736,
		"path": "../public/assets/agentPanelService-txCPd_ZM.js"
	},
	"/assets/agentRequestService-Cg821W_7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d8-P5o6Sjfy9FijAqNF3B71XdOI6q8\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 216,
		"path": "../public/assets/agentRequestService-Cg821W_7.js"
	},
	"/assets/agentService-BYn1xkf2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"21b-+73m044pT2n2udlZwxH1WcMy6XY\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 539,
		"path": "../public/assets/agentService-BYn1xkf2.js"
	},
	"/assets/agents-CHBbzOiZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-yd4vMoL1/DnsaiU6mVZ7t/uJkuc\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 167,
		"path": "../public/assets/agents-CHBbzOiZ.js"
	},
	"/assets/alert-dialog-Br2lLyxg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1355-6TmIFhwKNt+2+O4fZODiDavgm0k\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 4949,
		"path": "../public/assets/alert-dialog-Br2lLyxg.js"
	},
	"/assets/arrow-left-BJ80s0We.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-MzJ2/seTy1Jr9W8cRKaq3UVvRBU\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 165,
		"path": "../public/assets/arrow-left-BJ80s0We.js"
	},
	"/assets/arrow-right-DEt92_vj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a5-80CiAEqGetdsMNsaAAkH02lBmJE\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 165,
		"path": "../public/assets/arrow-right-DEt92_vj.js"
	},
	"/assets/arrow-up-right-BAOceg4e.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a7-FfiNH/g9LgNSPWFZ4KG4XktLuuI\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 167,
		"path": "../public/assets/arrow-up-right-BAOceg4e.js"
	},
	"/assets/avatar-HLZVS0pn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10c2-etZzpLjnFLL7c1MAftfOsJeCF/c\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 4290,
		"path": "../public/assets/avatar-HLZVS0pn.js"
	},
	"/assets/badge-Dj2nrX9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"305-sARRv1MLqRndCyxI19MpVb/LQ94\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 773,
		"path": "../public/assets/badge-Dj2nrX9T.js"
	},
	"/assets/badge-check-DCnXeSQu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13c-HW+9dHGp3v0ig+Y2NWQ+aLt3tO0\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 316,
		"path": "../public/assets/badge-check-DCnXeSQu.js"
	},
	"/assets/banners-BY2zr_VO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9e-CsaH8paY5oPy9piR98nt4IRyu7g\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 158,
		"path": "../public/assets/banners-BY2zr_VO.js"
	},
	"/assets/become-agent-C0R7BCJ-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"44e1-REXbyhpdebn5kAyLfp0E42qeiU4\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 17633,
		"path": "../public/assets/become-agent-C0R7BCJ-.js"
	},
	"/assets/building-2-BUvIvbhn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17f-IQ6OonQisola/2bINaOIIxv6rAQ\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 383,
		"path": "../public/assets/building-2-BUvIvbhn.js"
	},
	"/assets/business-rules-CaW5IkJW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3a94-VN/06lESUKDqIGsQ4mxeunkUqjg\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 14996,
		"path": "../public/assets/business-rules-CaW5IkJW.js"
	},
	"/assets/calendar-clock--bknUZnt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a-GL4QjlYbiW/nVLhd1hUjpvJpi9I\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 378,
		"path": "../public/assets/calendar-clock--bknUZnt.js"
	},
	"/assets/button-Bv5Wtn56.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7648-r5n6MSANwrWlnVX9tblRNiwWYKA\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 30280,
		"path": "../public/assets/button-Bv5Wtn56.js"
	},
	"/assets/card-D9GaPPZ4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"76c-s91Be2RxMrqBs6ZHtdp6AV4kcMs\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 1900,
		"path": "../public/assets/card-D9GaPPZ4.js"
	},
	"/assets/categories-CyhXM7rd.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e3e-9vqSLpKNuL9DSySV5sHae+LM5xY\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 3646,
		"path": "../public/assets/categories-CyhXM7rd.js"
	},
	"/assets/check-CMUWlbBh.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7c-ubPw/p8fm43jQLFpd2FA0reEGW8\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 124,
		"path": "../public/assets/check-CMUWlbBh.js"
	},
	"/assets/chevron-down-BSX6YjEJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"80-VXDX4wpR44z+fgn3FUoU4ZN2F70\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 128,
		"path": "../public/assets/chevron-down-BSX6YjEJ.js"
	},
	"/assets/chevron-right-CnT_PwnV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82-DokUeeLjw4yL3KKakOKga7f0XNI\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 130,
		"path": "../public/assets/chevron-right-CnT_PwnV.js"
	},
	"/assets/circle-alert-1s1A09ZL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fa-DALFhyvgAHofHYR/xjHeQRoWLcg\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 250,
		"path": "../public/assets/circle-alert-1s1A09ZL.js"
	},
	"/assets/circle-check-CvfRVS05.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b2-J36J3VeeTZdUK0ey0P/9PX4bZHA\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 178,
		"path": "../public/assets/circle-check-CvfRVS05.js"
	},
	"/assets/circle-question-mark-B_or9MZv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-kdmi6oJ2qMmwLG22xkir66cux/4\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 248,
		"path": "../public/assets/circle-question-mark-B_or9MZv.js"
	},
	"/assets/clipboard-list-BLo8LpKv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"19b-P6MsznnMlAh04MoyWi5VrPnEzDc\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 411,
		"path": "../public/assets/clipboard-list-BLo8LpKv.js"
	},
	"/assets/coupon-usage-KU1YQ7zj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1327-wjAntCg6Pzdb9c99OYdTW0+YNn8\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 4903,
		"path": "../public/assets/coupon-usage-KU1YQ7zj.js"
	},
	"/assets/couponService-yPZ5TVue.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1d5-AQnH2qSEd7VwLtXD7aRatjqWU2g\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 469,
		"path": "../public/assets/couponService-yPZ5TVue.js"
	},
	"/assets/coupons-CA2ibfff.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20cc-FnhmBcI4uOwFhSDWq8cz7PAe2AM\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 8396,
		"path": "../public/assets/coupons-CA2ibfff.js"
	},
	"/assets/createLucideIcon-DYXLr7lg.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4ab-ZXdfFDfCv40CSVKlO/UQ1fBzDaU\"",
		"mtime": "2026-12-17T08:36:28.955Z",
		"size": 1195,
		"path": "../public/assets/createLucideIcon-DYXLr7lg.js"
	},
	"/assets/dashboard-BEHFX4RK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12e-DUeZIsG/60IDkDmuvPnMHkw16Mg\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 302,
		"path": "../public/assets/dashboard-BEHFX4RK.js"
	},
	"/assets/dashboard-BXnMXCvO.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"43ed-B9OkTByEvI8I08HCPM5o2rJctlg\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 17389,
		"path": "../public/assets/dashboard-BXnMXCvO.js"
	},
	"/assets/dashboard-DEd_b4G3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-AMfmL5sQ65pb22f3cu3mSLVah/k\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 301,
		"path": "../public/assets/dashboard-DEd_b4G3.js"
	},
	"/assets/dashboard-qT2rOIU3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1366-vo2jrvAyN6auVwtcDyZqFH3XJAI\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 4966,
		"path": "../public/assets/dashboard-qT2rOIU3.js"
	},
	"/assets/dist-DHelEWWZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"800d-kF+X57K9ijkHQaf8U8G1IhBNa3I\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 32781,
		"path": "../public/assets/dist-DHelEWWZ.js"
	},
	"/assets/documents-DOzA4ivV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7ea-qy96p1T23V2tVZy6Rgk9FqXXGXY\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 2026,
		"path": "../public/assets/documents-DOzA4ivV.js"
	},
	"/assets/download-B_dvFgB9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e8-s6Vgg1gYr4a3WcaLN0FN/jI5vkM\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 232,
		"path": "../public/assets/download-B_dvFgB9.js"
	},
	"/assets/driver-directory-BNTfaU3-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2414-eiVxLtB//pFHjhEaCEXu7sDie1A\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 9236,
		"path": "../public/assets/driver-directory-BNTfaU3-.js"
	},
	"/assets/driverDocumentService-DHiCt-N-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6b6-JRop8TBLTtOWMPSACgLHUbtpTyM\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 1718,
		"path": "../public/assets/driverDocumentService-DHiCt-N-.js"
	},
	"/assets/driverService-CoE21f-h.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fd-28JKKpDeo8QxGRdoUjlwMPkxvtw\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 509,
		"path": "../public/assets/driverService-CoE21f-h.js"
	},
	"/assets/driverRegistrationService-CzByt2r7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"112-vP//wZL06InrmJkx5XFrYsB6biE\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 274,
		"path": "../public/assets/driverRegistrationService-CzByt2r7.js"
	},
	"/assets/drivers-BA9IxYSF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b38-LaBODyC8hc06x79BjSWx2k9qtZU\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 11064,
		"path": "../public/assets/drivers-BA9IxYSF.js"
	},
	"/assets/earnings-ChhFWXeC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-gJ/gjN2lvtRi0fzDmUIzIj3nCxw\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 301,
		"path": "../public/assets/earnings-ChhFWXeC.js"
	},
	"/assets/dropdown-menu-ChuR9lla.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d400-G0ZeaKo1oplV+jMSvrupdRT2rrU\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 54272,
		"path": "../public/assets/dropdown-menu-ChuR9lla.js"
	},
	"/assets/earnings-Cktqp-LX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12c-LJe9kuLemKdN/vfj2gIMECx49cs\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 300,
		"path": "../public/assets/earnings-Cktqp-LX.js"
	},
	"/assets/edit-3wsQDeQ-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"737-Wt1TWL1+WFbXhnt4tpPPvbCp4ys\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 1847,
		"path": "../public/assets/edit-3wsQDeQ-.js"
	},
	"/assets/edit-76WmOmaz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"872-t6YQpZtkN5xxY5hqEtl2TRgnBaA\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 2162,
		"path": "../public/assets/edit-76WmOmaz.js"
	},
	"/assets/edit-D2BLXc6w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"707-b/F50L38eb3IMoI7aRSZ3nFYmek\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 1799,
		"path": "../public/assets/edit-D2BLXc6w.js"
	},
	"/assets/edit-DALosw58.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2236-SRPgyRtni/NPPSdx6V5KtyaxHHA\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 8758,
		"path": "../public/assets/edit-DALosw58.js"
	},
	"/assets/edit-DBQ5o9Ci.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7b0-nANjb5PS0puutHgusbpPrlnHJvQ\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 1968,
		"path": "../public/assets/edit-DBQ5o9Ci.js"
	},
	"/assets/edit-DrPt9aoJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6fe-wJ3RwSB9bomeU0WXkbbL4UtMVCc\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 1790,
		"path": "../public/assets/edit-DrPt9aoJ.js"
	},
	"/assets/education-Bw5IcSKT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129e-4jrx47KTKSZUUdFN/ccDasxp0BQ\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 4766,
		"path": "../public/assets/education-Bw5IcSKT.js"
	},
	"/assets/educationService-BApGDoW6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b0-z8cFx3ddRVaZ//atB3morgeW/So\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 688,
		"path": "../public/assets/educationService-BApGDoW6.js"
	},
	"/assets/enquiries-C4Ed-RgT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"52-G9/JC6/ptaLJo3ueROod7cHBYko\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 82,
		"path": "../public/assets/enquiries-C4Ed-RgT.js"
	},
	"/assets/enquiries-CCa7DE0j.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"128-Af58AYgtpxZbwsFVKS86g1vRzRI\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 296,
		"path": "../public/assets/enquiries-CCa7DE0j.js"
	},
	"/assets/enquiryService-CJq3bUkW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ad-+/02FRutb4mtyUf69VtEgx+vFY0\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 941,
		"path": "../public/assets/enquiryService-CJq3bUkW.js"
	},
	"/assets/enquiries-C4urGO3p.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"129-EDhWC7V6xUs9AZEUj7vuBRu98nA\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 297,
		"path": "../public/assets/enquiries-C4urGO3p.js"
	},
	"/assets/external-link-DLZ5FfsR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fb-46fiQpDF8YVdzTd8euF89hWbPz4\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 251,
		"path": "../public/assets/external-link-DLZ5FfsR.js"
	},
	"/assets/eye-CXxtzH04.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"279-Pfg9k+Iq6kEskdL7ifZ+ic3Nqv8\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 633,
		"path": "../public/assets/eye-CXxtzH04.js"
	},
	"/assets/faqService-D_W04eUF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"222-4Q3qNKUtNqysQwIJoporJ95R7pU\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 546,
		"path": "../public/assets/faqService-D_W04eUF.js"
	},
	"/assets/faqs-LnpVcYRv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"127c-JkDHf16CAlTItmT10fYMIt3B08g\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 4732,
		"path": "../public/assets/faqs-LnpVcYRv.js"
	},
	"/assets/file-text-DlDnP1qc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"181-+qVjiBmOV1WYccBC2ymj0gmk+m0\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 385,
		"path": "../public/assets/file-text-DlDnP1qc.js"
	},
	"/assets/franchises-CHQ9NNY_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a8-nVlsqKGlyCpAIUPQaxbI8RQNzos\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 168,
		"path": "../public/assets/franchises-CHQ9NNY_.js"
	},
	"/assets/headset-D-x_xex5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12a-VLs0TD9sgBDH12netqoIc98sWl0\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 298,
		"path": "../public/assets/headset-D-x_xex5.js"
	},
	"/assets/history-Dvf-RPTp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ed-IewXjD3e76jIkQNyNP5rZT9oRlY\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 237,
		"path": "../public/assets/history-Dvf-RPTp.js"
	},
	"/assets/house-BjurH42r.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fb-347/cYa2UhIQH5JYUZFv+u/ZIhI\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 507,
		"path": "../public/assets/house-BjurH42r.js"
	},
	"/assets/image-naKqo6kL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10d-yinks1188OHOU7892c0dO3ekQpQ\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 269,
		"path": "../public/assets/image-naKqo6kL.js"
	},
	"/assets/image-plus-CwRjcqDw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16b-JtKXRIBiUBA5huWYKuGhc+YK6c4\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 363,
		"path": "../public/assets/image-plus-CwRjcqDw.js"
	},
	"/assets/index-BOp5N4HU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48851-pbkyyC28HDncurNsAYBKBu4UvVI\"",
		"mtime": "2026-12-17T08:36:28.952Z",
		"size": 297041,
		"path": "../public/assets/index-BOp5N4HU.js"
	},
	"/assets/indiaStatesCities-y3534UGx.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1774-6Buc13YlrBcKZnwG2366qJyKzHg\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 6004,
		"path": "../public/assets/indiaStatesCities-y3534UGx.js"
	},
	"/assets/info-CJkX1ma_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cc-GRdYaJlbGJhHlCbQ/hPmvvY/PAw\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 204,
		"path": "../public/assets/info-CJkX1ma_.js"
	},
	"/assets/input-BVggMhiz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"26e-gcNOjiHYGOSUnBQZHqn68kx/vso\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 622,
		"path": "../public/assets/input-BVggMhiz.js"
	},
	"/assets/instructions-B6XbNn84.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a3-YzlWg0BWDrZesFlM///k3Bk3HwI\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 163,
		"path": "../public/assets/instructions-B6XbNn84.js"
	},
	"/assets/jsx-runtime-CFD9_TfC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"20ee-nxGoyVMvPBb0Z+EQGjS+eZtyiWE\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 8430,
		"path": "../public/assets/jsx-runtime-CFD9_TfC.js"
	},
	"/assets/label-DuKbCW4U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3e3-cJ+xgSjV4jIFMmZbN0pquicmsbU\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 995,
		"path": "../public/assets/label-DuKbCW4U.js"
	},
	"/assets/link-sjYHJGYI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5925-Xq7gdnUtyu6u9voHd2A+D/wnibE\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 22821,
		"path": "../public/assets/link-sjYHJGYI.js"
	},
	"/assets/login-CopaF_m4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"91d-9mFEVQjfIzfJzW5zM9mDN2zF34k\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 2333,
		"path": "../public/assets/login-CopaF_m4.js"
	},
	"/assets/mail-C1GUw6BU.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-Z2Gc8mRnWMz5XtLd3EErNwP6rfQ\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 213,
		"path": "../public/assets/mail-C1GUw6BU.js"
	},
	"/assets/map-pin-D2a9oEvR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"103-G+v06iKeNJoZ2Nd+ArBTsKCDvl8\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 259,
		"path": "../public/assets/map-pin-D2a9oEvR.js"
	},
	"/assets/message-square-text-BoS2TnkA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"15a-4znDZSeERIwqhAcVcbN7O8StIrg\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 346,
		"path": "../public/assets/message-square-text-BoS2TnkA.js"
	},
	"/assets/new-B8OZxQdr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e1-8oLnbaUO4N/XdszIYO7vx8PCQiU\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 1249,
		"path": "../public/assets/new-B8OZxQdr.js"
	},
	"/assets/new-CQM6-iQq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"459-4o6Crdy8gMp6qwtH9jKn/s5WwIs\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 1113,
		"path": "../public/assets/new-CQM6-iQq.js"
	},
	"/assets/new-DY6hUgkR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42c-2VajgI0IHuxsfbD3CJmx3ot9Hw4\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 1068,
		"path": "../public/assets/new-DY6hUgkR.js"
	},
	"/assets/new-Dx-wM1ap.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5cd-qZXmYICBV+MoHmFoW7N8I+2BwIk\"",
		"mtime": "2026-12-17T08:36:28.956Z",
		"size": 1485,
		"path": "../public/assets/new-Dx-wM1ap.js"
	},
	"/assets/new-VcaTerYn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4b3-7UrLH1x+jhEx1eguceI/iWyQBOc\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 1203,
		"path": "../public/assets/new-VcaTerYn.js"
	},
	"/assets/partner-commissions-Or-MNeaC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"95-Yi9AXxe6uldiSvrL/bmcNHC5ikY\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 149,
		"path": "../public/assets/partner-commissions-Or-MNeaC.js"
	},
	"/assets/partners._id-CH5hIaAk.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d8-G8lmpVl4h3nJhKtp4sn4x1MOyaQ\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 216,
		"path": "../public/assets/partners._id-CH5hIaAk.js"
	},
	"/assets/payments-DIMsUH--.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"163d-XTDw16SQPxZswuY4FFTW68vl6mk\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 5693,
		"path": "../public/assets/payments-DIMsUH--.js"
	},
	"/assets/pencil-C0qpxEi4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"114-CLOvHMkCSJ83cMaVWTsJFyc5EiA\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 276,
		"path": "../public/assets/pencil-C0qpxEi4.js"
	},
	"/assets/period-DFz2Kq0f.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3af-eILjw4/mjh8jMFqONz14RzPnH8s\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 943,
		"path": "../public/assets/period-DFz2Kq0f.js"
	},
	"/assets/phone-CEDSqNDN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"142-BQF/yPz40+H6inXunL3LDsFv/wo\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 322,
		"path": "../public/assets/phone-CEDSqNDN.js"
	},
	"/assets/phone-call-BMxCDRSm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a7-SxApbWOiJhV7AyOMRDSNdfrAuHk\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 423,
		"path": "../public/assets/phone-call-BMxCDRSm.js"
	},
	"/assets/plus-Ct_wQb_i.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"99-F5iGGSqoCzqZFxA7a8bh7hLSeYE\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 153,
		"path": "../public/assets/plus-Ct_wQb_i.js"
	},
	"/assets/plans-jid_3Zqa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"caf-4pV5edfG16LBmqrzba8DGY1LRZk\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 3247,
		"path": "../public/assets/plans-jid_3Zqa.js"
	},
	"/assets/profile-mAJAUukj.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cca-GA1waseerQ9A31sJ/Qn7qitC4Gk\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 3274,
		"path": "../public/assets/profile-mAJAUukj.js"
	},
	"/assets/privacy-policy-BoUcV8T9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7030-CnHh71hj8tSMPOCL4H451J3slu4\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 28720,
		"path": "../public/assets/privacy-policy-BoUcV8T9.js"
	},
	"/assets/purchases-Cw1bJTu3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"508-yutbygg2SzKwaxJG6cvdg7JORr8\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 1288,
		"path": "../public/assets/purchases-Cw1bJTu3.js"
	},
	"/assets/razorpay-BU7-KI7N.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b22-boM9UhFhPSedbaJefrORGfwq7c8\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 2850,
		"path": "../public/assets/razorpay-BU7-KI7N.js"
	},
	"/assets/react-dom-B7QfK7fM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dda-oo6qGDw0iFSFegJgZXq/KapN7vs\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 3546,
		"path": "../public/assets/react-dom-B7QfK7fM.js"
	},
	"/assets/refresh-cw-BWOlLr_a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"141-ZgUjCeJdx6ZzjQsDax7guI2vnTs\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 321,
		"path": "../public/assets/refresh-cw-BWOlLr_a.js"
	},
	"/assets/registrations-DMElRHFR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1128-jsTc45fbQps8y5+9aTmTBOz6xdA\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 4392,
		"path": "../public/assets/registrations-DMElRHFR.js"
	},
	"/assets/review-desk-BiOkluh8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4c6-XvouUzln1icV3RBHgkUam/JCqzw\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 1222,
		"path": "../public/assets/review-desk-BiOkluh8.js"
	},
	"/assets/review-plans-iQO3Xoln.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fa-iAsqoFxsa/iYqS+3rbFVNT7J1Og\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 250,
		"path": "../public/assets/review-plans-iQO3Xoln.js"
	},
	"/assets/reviews-CGAu3PyW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"49-AUdsIqmFHuWg9ovj6PzH92jgbec\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 73,
		"path": "../public/assets/reviews-CGAu3PyW.js"
	},
	"/assets/ride-feedback-tsjsRZVr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12a3-AHuYmk35Z1fP0tULpalTe8fGZII\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 4771,
		"path": "../public/assets/ride-feedback-tsjsRZVr.js"
	},
	"/assets/rides-IKZrJD1m.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"54f3-yzv6M7fTFtUcxL7e++CFIcJE9hQ\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 21747,
		"path": "../public/assets/rides-IKZrJD1m.js"
	},
	"/assets/safarSurakshaPlanService-DVdXje_P.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3f7-zcxq2FduyGH7AfJsne6HMbbYAvE\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 1015,
		"path": "../public/assets/safarSurakshaPlanService-DVdXje_P.js"
	},
	"/assets/salesPeriod-C9CDFZTo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"77d-2XZhkZ38Tcbwxv+3HYRd6lOnsQQ\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 1917,
		"path": "../public/assets/salesPeriod-C9CDFZTo.js"
	},
	"/assets/separator-BPnobP5w.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5c9-jv9pLVKT1p9evxqTGykWN3eI4zM\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 1481,
		"path": "../public/assets/separator-BPnobP5w.js"
	},
	"/assets/serviceMaster-BWhkB5e5.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"180-cE5aFqvVgg7ZJVNZQTQIMqb7iVg\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 384,
		"path": "../public/assets/serviceMaster-BWhkB5e5.js"
	},
	"/assets/services._slug-CB6EtLRv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"143-32K5i1VLmj0LF0k9NVr8kEKdjs8\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 323,
		"path": "../public/assets/services._slug-CB6EtLRv.js"
	},
	"/assets/services-DCsScVWr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1fc9-PZF2JerGhxvXEzzQNcgUEeZYdFo\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 8137,
		"path": "../public/assets/services-DCsScVWr.js"
	},
	"/assets/sheet-CID8wYwK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c7-iMN6K4qFNpmN82fc4jAbVt9N0Vw\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 2503,
		"path": "../public/assets/sheet-CID8wYwK.js"
	},
	"/assets/shield-check-BNZL_jwi.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"140-gn6NYrpwhIG+NqQSWfCGftJvXeU\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 320,
		"path": "../public/assets/shield-check-BNZL_jwi.js"
	},
	"/assets/skeleton-BV2oHwnb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e5-c9J2vkkrEVW0scawO3TpbDoT1uw\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 229,
		"path": "../public/assets/skeleton-BV2oHwnb.js"
	},
	"/assets/sliders-horizontal-DudftzZF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a8-ruXhMPD/5n1i50ivl3HxB24ksxI\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 424,
		"path": "../public/assets/sliders-horizontal-DudftzZF.js"
	},
	"/assets/sold-plans-Bwpquk-W.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12e-XjNKxe0v5cjB/+aFIjUPqGOOaNo\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 302,
		"path": "../public/assets/sold-plans-Bwpquk-W.js"
	},
	"/assets/sold-plans-DXz7B32j.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12d-pw1rmbtM7FunlfPmerzUf9+MaII\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 301,
		"path": "../public/assets/sold-plans-DXz7B32j.js"
	},
	"/assets/styles-CKdyklor.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"15255-DyBXNh5lVwxI367khkDAiWzRCW8\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 86613,
		"path": "../public/assets/styles-CKdyklor.css"
	},
	"/assets/subscriptions-qG-CE6An.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1430-fheNLro7YfdoI3Rxx1wIZt1Gizw\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 5168,
		"path": "../public/assets/subscriptions-qG-CE6An.js"
	},
	"/assets/table-CsLwA13q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"678-irKNILBuQ8Aa4vGBHV/Z3Ge5igs\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 1656,
		"path": "../public/assets/table-CsLwA13q.js"
	},
	"/assets/terms-C6HOCVq8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9c-OHA1dsohw7MqSzffPUhask2+zFY\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 156,
		"path": "../public/assets/terms-C6HOCVq8.js"
	},
	"/assets/textarea-CIHWqCI9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"208-hu2ZPEokmIeFNuhC2s6wXlCAckU\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 520,
		"path": "../public/assets/textarea-CIHWqCI9.js"
	},
	"/assets/trash-2-BhyaS_MC.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-0Hog1bRrP5GFxssUyQ8LbK8/968\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 328,
		"path": "../public/assets/trash-2-BhyaS_MC.js"
	},
	"/assets/upload-wQ6xH_hv.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"10a5-eqpQtdB7YbCny+U6Dp5mOyoquqc\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 4261,
		"path": "../public/assets/upload-wQ6xH_hv.js"
	},
	"/assets/useAbout-BSWJeH3k.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e2b-dyGlY8gQDPyXdY1N9sliQjzFmEs\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 3627,
		"path": "../public/assets/useAbout-BSWJeH3k.js"
	},
	"/assets/useEducationCategories-BD0-1Y6U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1288-UpsJEVC30sxITNlNJ21f34XYTZA\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 4744,
		"path": "../public/assets/useEducationCategories-BD0-1Y6U.js"
	},
	"/assets/useMatch-CMR0R8t7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4a1-lT6rK2ByNwzZ3X5j+EzWZhC/r0Q\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 1185,
		"path": "../public/assets/useMatch-CMR0R8t7.js"
	},
	"/assets/useQuery-CSfSA58E.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2254-guxrRzoB1/YCYvkNHMCfq/8hhhE\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 8788,
		"path": "../public/assets/useQuery-CSfSA58E.js"
	},
	"/assets/useRouter-CmLn4oke.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2b2-1rs86fiQ0VUrfSq8IlvjUACVhI8\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 690,
		"path": "../public/assets/useRouter-CmLn4oke.js"
	},
	"/assets/user-CK9CjMi6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c4-gq1YufETMU/7CU9NttbI36noZpk\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 196,
		"path": "../public/assets/user-CK9CjMi6.js"
	},
	"/assets/userService-BNttpwWq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"175-874InBYDPSzUez9a9pxkjQOFRLs\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 373,
		"path": "../public/assets/userService-BNttpwWq.js"
	},
	"/assets/users-D8LgAy9T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"132-T9EdzsZanSOlFIrDuQQdrEQSWJM\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 306,
		"path": "../public/assets/users-D8LgAy9T.js"
	},
	"/assets/users-DcHLbBH4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3660-Qn3Qf3PtEEUD/iBDotUeVuAejKY\"",
		"mtime": "2026-12-17T08:36:28.957Z",
		"size": 13920,
		"path": "../public/assets/users-DcHLbBH4.js"
	},
	"/assets/verification-BU3yP2WP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d37-GijAssmbqGeCrJHwZW+qLT+pnJ0\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 3383,
		"path": "../public/assets/verification-BU3yP2WP.js"
	},
	"/assets/video-ct49Vbun.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f8-gl0jKuIZQq4EsLPlWEn6krDWcrY\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 248,
		"path": "../public/assets/video-ct49Vbun.js"
	},
	"/assets/view-Do4s8pEA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"63a-PpgAaQz9j32LkSUx2Nd8WUOLTH0\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 1594,
		"path": "../public/assets/view-Do4s8pEA.js"
	},
	"/assets/wahano-safar-suraksha-BFEoL_0U.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d2d2-pydjvUctKshcsF0KSXXOWBRz9ks\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 53970,
		"path": "../public/assets/wahano-safar-suraksha-BFEoL_0U.js"
	},
	"/assets/wahano-safar-suraksha-plans-BkkgnLq6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"17a3-KQt/+Tw1SGYJvbFoxj23JDgnFDA\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 6051,
		"path": "../public/assets/wahano-safar-suraksha-plans-BkkgnLq6.js"
	},
	"/assets/wallet-BO2dTMVL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11e-KsPTctZRTT+2qY2XP2wHYVJVWw4\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 286,
		"path": "../public/assets/wallet-BO2dTMVL.js"
	},
	"/assets/wallet-cards-Cdd6A7JB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"148-YOoj0sfXN9f9n+vvLOoPg8Ey5Pk\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 328,
		"path": "../public/assets/wallet-cards-Cdd6A7JB.js"
	},
	"/assets/wallet-naWV-1ga.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d5-2Lj670Ywe6UfdLoEFv0ZTTqyUYw\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 213,
		"path": "../public/assets/wallet-naWV-1ga.js"
	},
	"/assets/wallets-nLr3ZUzm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"48-jK0HvDTp8Dzczfl/D1huap4NJ2Q\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 72,
		"path": "../public/assets/wallets-nLr3ZUzm.js"
	},
	"/assets/withdraw-requests-BXTTWxFW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"22fd-68X7rbc0aUqfVZ5D5r4T3NBaQkY\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 8957,
		"path": "../public/assets/withdraw-requests-BXTTWxFW.js"
	},
	"/assets/x-C8KfLpuG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9a-cEASlw4mm4raLLKkjJZ6V05LYrE\"",
		"mtime": "2026-12-17T08:36:28.958Z",
		"size": 154,
		"path": "../public/assets/x-C8KfLpuG.js"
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
var _lazy_HEWcjF = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_HEWcjF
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
