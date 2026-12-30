import { requireTerms } from "../finance/models.js";
import { protect } from "../../middleware/authMiddleware.js";
//
// Public routes (no login needed) for the "Buy Plan" flow at /safar-suraksha/:slug/apply.
import express from "express";

import {
  activationStatus,
  createSafarSurakshaApplication,
  createPaymentOrder,
  previewWallet,
  cancelWallet,
  reportAttempt,
  validateCoupon,
  verifyPaymentAndCreateApplication,
} from "./safarSurakshaApplicationController.js";

const router = express.Router();

router.post("/activation-status", activationStatus);
router.post("/validate-coupon", validateCoupon);
const optionalWallet: express.RequestHandler = (req, res, next) => {
  if (
    req.body?.channel === "mobile" ||
    req.body?.useWallet === true ||
    req.body?.checkout
  )
    return protect(req, res, next);
  return next();
};
router.post("/wallet-quote", optionalWallet, previewWallet);
router.post("/cancel-wallet", protect, cancelWallet);
router.post("/payment-attempt", reportAttempt);
router.post("/payment-order", optionalWallet, requireTerms, createPaymentOrder);
router.post("/verify-payment", verifyPaymentAndCreateApplication);
router.post("/", optionalWallet, requireTerms, createSafarSurakshaApplication);

export default router;
