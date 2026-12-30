import { driverNotifications } from "./notifications.js";
import { driverComplaints } from "./complaints.js";
import { purchaseHistory } from "./purchaseHistory.js";
import { profileManagement } from "./profileManagement.js";
import { ownReviewProfile } from "../reviews/profile.js";
import { driverRequests } from "../finance/requests.js";
import { subscriptions } from "../reviews/subscriptions.js";
import { driverRides } from "../reviews/rides.js";
import { wallets } from "../finance/walletRoutes.js";
import { selfVerification } from "./directory.js";
//
// Mounted at /api/driver — only logged-in drivers can use these.
import express from "express";

import { getMySafarSuraksha } from "./driverController.js";
import { getMyDocuments } from "./driverDocumentController.js";
import { ROLES } from "../../constants/roles.js";
import { authorizeRoles, protect } from "../../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles(ROLES.DRIVER));
router.post("/payments/:orderId/check", async (req, res) => {
  const { checkOrder } = await import("../finance/recovery.js");
  await checkOrder(req, res, req.user!._id);
});
router.use("/notifications", driverNotifications);
router.use("/complaints", driverComplaints);
router.use("/payment-requests", driverRequests);
router.use("/subscriptions", subscriptions);
router.use("/rides", driverRides);
router.use("/review-profile", ownReviewProfile);
router.use("/profile", profileManagement);
router.use("/verification", selfVerification);
router.get("/wallet", wallets);
router.get("/purchase-history", purchaseHistory);

router.get("/safar-suraksha", getMySafarSuraksha);

// Documents the admin uploaded for this driver's registrations
router.get("/documents", getMyDocuments);

export default router;
