import recovery from "./recovery.js";
import express from "express";
import { getMe, login, loginWithMobile, logout } from "./authController.js";
import { protect } from "../../middleware/authMiddleware.js";
import { recordLogin } from "../operations/accessPolicy.js";
const router = express.Router();
router.use(recordLogin);
router.use(recovery);
router.post("/login", login);
// Agents + drivers only (mobile number + password). Admin keeps using /login.
router.post("/login-mobile", loginWithMobile);
router.get("/me", protect, getMe);
router.post("/logout", protect, logout);
export default router;
//# sourceMappingURL=authRoutes.js.map