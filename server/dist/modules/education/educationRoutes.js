//
// Public education routes (no login needed) — used by the /wahano-safar-suraksha page.
// Admin add / delete routes live in adminRoutes.ts.
import express from "express";
import { getEducationCategories } from "./educationCategoryController.js";
import { getEducationVideos } from "./educationController.js";
const router = express.Router();
router.get("/", getEducationVideos);
router.get("/categories", getEducationCategories);
export default router;
//# sourceMappingURL=educationRoutes.js.map