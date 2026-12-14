// wahano-insurance/server/routes/insurancePlanRoutes.ts
//
// Public insurance plan routes (no login needed) — used by the /insurance page
// and the plan detail page. Admin routes live in adminRoutes.ts.
import express from "express";
import { getInsurancePlanBySlug, getPublicInsurancePlans, } from "../controllers/insurancePlanController.js";
const router = express.Router();
router.get("/", getPublicInsurancePlans);
router.get("/:slug", getInsurancePlanBySlug);
export default router;
//# sourceMappingURL=insurancePlanRoutes.js.map