// wahano-insurance/server/routes/insuranceFaqRoutes.ts
//
// Public insurance FAQ route (no login needed) — used by the website FAQ section.
// Admin add / edit / delete routes live in adminRoutes.ts (/api/admin/insurance-faqs).
import express from "express";
import { getInsuranceFaqs } from "../controllers/insuranceFaqController.js";
const router = express.Router();
router.get("/", getInsuranceFaqs);
export default router;
//# sourceMappingURL=insuranceFaqRoutes.js.map