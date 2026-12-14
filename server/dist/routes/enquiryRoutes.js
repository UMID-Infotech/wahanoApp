// wahano-insurance/server/routes/enquiryRoutes.ts
//
// Public enquiry route (no login needed) — the "Request a call back" form on /insurance.
//
//   POST /api/enquiries
//
// The admin and agent routes (list enquiries, add a follow-up) live in
// adminRoutes.ts and agentPanelRoutes.ts, because they need a logged-in user.
import express from "express";
import { createEnquiry } from "../controllers/enquiryController.js";
const router = express.Router();
router.post("/", createEnquiry);
export default router;
//# sourceMappingURL=enquiryRoutes.js.map