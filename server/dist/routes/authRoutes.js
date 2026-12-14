// wahano-insurance/server/routes/authRoutes.ts
import express from "express";
import { getMe, login, loginWithMobile, logout, } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
const router = express.Router();
router.post("/login", login);
// Agents + drivers only (mobile number + password). Admin keeps using /login.
router.post("/login-mobile", loginWithMobile);
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);
export default router;
//# sourceMappingURL=authRoutes.js.map