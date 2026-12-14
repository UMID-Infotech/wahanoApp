//
// Public Safar Suraksha FAQ route (no login needed) — used by the website FAQ section.
// Admin add / edit / delete routes live in adminRoutes.ts (/api/admin/safar-suraksha/faqs).
import express from "express";
import { getSafarSurakshaFaqs } from "../controllers/safarSurakshaFaqController.js";
const router = express.Router();
router.get("/", getSafarSurakshaFaqs);
export default router;
//# sourceMappingURL=safarSurakshaFaqRoutes.js.map