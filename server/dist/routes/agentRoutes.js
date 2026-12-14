//
// Public route (no login needed) — receives the form on /safar-suraksha/become-agent.
// Admin list / status routes live in adminRoutes.ts.
import express from "express";
import { registerAgent } from "../controllers/agentController.js";
const router = express.Router();
router.post("/register", registerAgent);
export default router;
//# sourceMappingURL=agentRoutes.js.map