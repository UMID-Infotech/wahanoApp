// wahano-insurance/server/routes/agentRequestRoutes.ts
//
// Public route (no login needed) — receives the form on /insurance/become-agent.
// Admin list / follow-up routes live in adminRoutes.ts.
import express from "express";
import { createAgentRequest } from "../controllers/agentRequestController.js";
const router = express.Router();
router.post("/", createAgentRequest);
export default router;
//# sourceMappingURL=agentRequestRoutes.js.map