//
// Public routes (no login needed) for the "Buy Plan" flow at /safar-suraksha/:slug/apply.
import express from "express";
import { createSafarSurakshaApplication, createPaymentOrder, validateCoupon, verifyPaymentAndCreateApplication, } from "../controllers/safarSurakshaApplicationController.js";
const router = express.Router();
router.post("/validate-coupon", validateCoupon);
router.post("/payment-order", createPaymentOrder);
router.post("/verify-payment", verifyPaymentAndCreateApplication);
router.post("/", createSafarSurakshaApplication);
export default router;
//# sourceMappingURL=safarSurakshaApplicationRoutes.js.map