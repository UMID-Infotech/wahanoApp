import { m as createFileRoute, p as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/new-BUhgQJuv.js
var $$splitComponentImporter = () => import("./new-Dgu6FzY1.mjs");
var Route = createFileRoute("/admin/agents/new")({
	validateSearch: (search) => ({ partner: search["partner"] === "off_role_agent" ? "off_role_agent" : "on_role_agent" }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
