// wahano-insurance/server/routes/educationRoutes.ts
//
// Public education routes (no login needed) — used by the /insurance page.
// Admin add / delete routes live in adminRoutes.ts.
import express from "express";
import { getEducationCategories } from "../controllers/educationCategoryController.js";
import { getEducationVideos } from "../controllers/educationController.js";
const router = express.Router();
router.get("/", getEducationVideos);
router.get("/categories", getEducationCategories);
export default router;
//# sourceMappingURL=educationRoutes.js.map