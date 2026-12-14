// wahano-insurance/server/routes/insuranceApplicationRoutes.ts
//
// Public routes (no login needed) for the "Get insured" flow at /insurance/:slug/apply.
import express from "express";
import { createInsuranceApplication, createPaymentOrder, validateCoupon, verifyPaymentAndCreateApplication, } from "../controllers/insuranceApplicationController.js";
const router = express.Router();
router.post("/validate-coupon", validateCoupon);
router.post("/payment-order", createPaymentOrder);
router.post("/verify-payment", verifyPaymentAndCreateApplication);
router.post("/", createInsuranceApplication);
export default router;
//# sourceMappingURL=insuranceApplicationRoutes.js.map