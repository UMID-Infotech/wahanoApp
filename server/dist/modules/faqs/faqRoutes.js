//
// Public FAQ routes (no login needed) — used by the website FAQ section.
// Admin add / delete routes live in adminRoutes.ts.
import express from "express";
import { getFaqs, createFaq, deleteFaq, updateFaq, getFaqById, listFaqs, } from "./faqController.js";
const router = express.Router();
router.get("/", getFaqs);
export const adminFaqs = express.Router();
adminFaqs.route("/").get(listFaqs(true)).post(createFaq);
adminFaqs.route("/:id").get(getFaqById).put(updateFaq).delete(deleteFaq);
export default router;
//# sourceMappingURL=faqRoutes.js.map