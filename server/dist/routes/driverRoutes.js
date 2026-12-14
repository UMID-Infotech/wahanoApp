// wahano-insurance/server/routes/driverRoutes.ts
//
// Mounted at /api/driver — only logged-in drivers can use these.
import express from "express";
import { getMyInsurance } from "../controllers/driverController.js";
import { getMyDocuments } from "../controllers/driverDocumentController.js";
import { ROLES } from "../constants/roles.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
const router = express.Router();
router.use(protect, authorizeRoles(ROLES.DRIVER));
router.get("/insurance", getMyInsurance);
// Documents the admin uploaded for this driver's registrations
router.get("/documents", getMyDocuments);
export default router;
//# sourceMappingURL=driverRoutes.js.map