//
// Public Safar Suraksha plan routes (no login needed) — used by the /wahano-safar-suraksha page
// and the plan detail page. Admin routes live in adminRoutes.ts.
import express from "express";
import { getSafarSurakshaPlanBySlug, getPublicSafarSurakshaPlans, } from "../controllers/safarSurakshaPlanController.js";
const router = express.Router();
router.get("/", getPublicSafarSurakshaPlans);
router.get("/:slug", getSafarSurakshaPlanBySlug);
export default router;
//# sourceMappingURL=safarSurakshaPlanRoutes.js.map