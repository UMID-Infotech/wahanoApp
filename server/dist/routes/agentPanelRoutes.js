// wahano-insurance/server/routes/agentPanelRoutes.ts
//
// Mounted at /api/agent — only logged-in on-role and off-role agents can use these.
// (The public "Become an agent" form is in agentRoutes.ts under /api/agents.)
import express from "express";
import { addMyAccount, deleteMyAccount, getMyAccounts, setActiveAccount, } from "../controllers/agentAccountController.js";
import { addFollowUp, getEnquiries } from "../controllers/enquiryController.js";
import { getMyEarnings, getMyReferralCodes, getMySoldPlans, requestWithdrawal, } from "../controllers/agentPanelController.js";
import { ROLES } from "../constants/roles.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
const router = express.Router();
router.use(protect, authorizeRoles(ROLES.ON_ROLE_AGENT, ROLES.OFF_ROLE_AGENT));
router.get("/referral-codes", getMyReferralCodes);
router.get("/earnings", getMyEarnings);
router.get("/sold-plans", getMySoldPlans);
router.post("/withdrawals", requestWithdrawal);
// Contact-form enquiries from /insurance — every agent can call a lead and add a follow-up.
// Agents only receive the LATEST follow-up of each lead (the full history is admin-only).
router.get("/enquiries", getEnquiries);
router.post("/enquiries/:id/follow-ups", addFollowUp);
// Payment accounts (bank / UPI) — many allowed, one active
router.get("/accounts", getMyAccounts);
router.post("/accounts", addMyAccount);
router.patch("/accounts/:id/active", setActiveAccount);
router.delete("/accounts/:id", deleteMyAccount);
export default router;
//# sourceMappingURL=agentPanelRoutes.js.map