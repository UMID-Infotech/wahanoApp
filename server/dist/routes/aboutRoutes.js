// wahano-insurance/server/routes/aboutRoutes.ts
//
// Public About-section route (no login needed) — used by the website About section.
// The admin read / save routes live in adminRoutes.ts (/api/admin/about).
import express from "express";
import { getAbout } from "../controllers/aboutController.js";
const router = express.Router();
router.get("/", getAbout);
export default router;
//# sourceMappingURL=aboutRoutes.js.map