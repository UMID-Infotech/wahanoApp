// wahano-insurance/server/routes/faqRoutes.ts
//
// Public FAQ routes (no login needed) — used by the website FAQ section.
// Admin add / delete routes live in adminRoutes.ts.
import express from "express";
import { getFaqs } from "../controllers/faqController.js";
const router = express.Router();
router.get("/", getFaqs);
export default router;
//# sourceMappingURL=faqRoutes.js.map