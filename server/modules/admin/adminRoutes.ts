import { getCompany, saveCompany } from "../company/settings.js";
import { serviceIcons } from "../services/serviceIcons.js";
import { env } from "../../config/env.js";
import { updateSafarPrice, priceHistory } from "../services/planPricing.js";
import { business } from "./business.js";
import { complaints } from "./complaints.js";
import { adminRequests } from "../finance/requests.js";
import { payments } from "./payments.js";
import { reviewAccess } from "../reviews/access.js";
import { reviewAdmin } from "../reviews/admin.js";
import { purchases, retryPurchase } from "./purchases.js";
import { wallets } from "../finance/walletRoutes.js";
import { directory } from "../drivers/directory.js";
import { partnerReport } from "../agents/report.js";
import { websiteAdmin } from "../services/website.js";
import { ruleRoutes } from "../rules/routes.js";
import {
  getAgentRequests,
  updateAgentRequestFollowUp,
} from "../agents/agentRequestController.js";
import express from "express";

import { getAbout, saveAbout } from "../about/aboutController.js";
import { getDashboardStats } from "./adminController.js";
import {
  getWithdrawals,
  updateWithdrawalStatus,
} from "../withdrawals/adminWithdrawalController.js";
import {
  createCoupon,
  getCouponById,
  getCoupons,
  updateCoupon,
  updateCouponStatus,
} from "../coupons/couponController.js";
import {
  getDriverDocument,
  uploadDriverDocument,
} from "../drivers/driverDocumentController.js";
import {
  getCouponUsage,
  getDriverRegistrations,
} from "../drivers/driverRegistrationController.js";
import {
  registrations,
  decideRegistration,
  createAgentByAdmin,
  getAgentById,
  getAgents,
  updateAgentByAdmin,
  updateAgentStatus,
} from "../agents/agentController.js";
import {
  getEducationCategories,
  updateEducationCategories,
} from "../education/educationCategoryController.js";
import {
  createEducationVideo,
  deleteEducationVideo,
  getEducationVideoById,
  getEducationVideos,
  updateEducationVideo,
} from "../education/educationController.js";
import {
  assignEnquiries,
  addFollowUp,
  getEnquiries,
} from "../enquiries/enquiryController.js";
import { getLawyeredStatus, retryLawyered } from "./lawyeredAdminController.js";
import {
  deleteService,
  listServices,
  saveService,
} from "../services/serviceController.js";
import { adminFaqs } from "../faqs/faqRoutes.js";

import {
  createSafarSurakshaPlan,
  deleteSafarSurakshaPlan,
  getAdminSafarSurakshaPlanById,
  getAdminSafarSurakshaPlans,
  updateSafarSurakshaPlan,
  updateSafarSurakshaPlanStatus,
} from "../safar-suraksha/safarSurakshaPlanController.js";
import {
  createSubAdmin,
  deleteUserByAdmin,
  getUserById,
  getUsers,
  updateUserByAdmin,
} from "../users/userController.js";
import { ROLES } from "../../constants/roles.js";
import { authorizeRoles, protect } from "../../middleware/authMiddleware.js";
import { uploadDocument } from "../../middleware/documentUploadMiddleware.js";
import { uploadPlanImages } from "../../middleware/planUploadMiddleware.js";
import { uploadThumbnail } from "../../middleware/uploadMiddleware.js";

import { accessRoutes, recordChanges } from "../operations/accessRoutes.js";
import { staffSummary } from "./staff.js";
const router = express.Router();

// Every route below requires a logged-in admin
router.use(
  protect,
  authorizeRoles(ROLES.ADMIN, ROLES.SUB_ADMIN),
  reviewAccess,
  recordChanges,
);
router.get("/company-settings", getCompany);
router.put("/company-settings", saveCompany);
router.use("/payment-requests", adminRequests);
router.use("/complaints", complaints);
router.use("/payments", payments);
router.use("/reviews", reviewAdmin);
router.use("/driver-directory", directory);
router.get("/wallets", wallets);
router.get("/wallets/:id", wallets);
router.use(websiteAdmin);
router.use("/access", accessRoutes);
router.use("/business-rules", ruleRoutes);

router.get("/agent-requests", getAgentRequests);
router.patch("/agent-requests/:id/follow-up", updateAgentRequestFollowUp);

router
  .route(["/business/costs", "/business/commissions"])
  .all(authorizeRoles(ROLES.ADMIN))
  .get(business)
  .post(business);
router.get(["/business", "/business/export"], business);
router.get("/dashboard", getDashboardStats);

// About section of the Safar Suraksha website (English + Hindi + Hinglish) — read and save.
// There is only one About section: the first save creates it, later saves edit it.
// Managed from /admin/about and shown in the website's About section.
router.get("/about", getAbout);
router.put("/about", saveAbout);

router.get("/price-history/:module/:id", priceHistory);
router.patch("/safar-suraksha/plans/:id/pricing", updateSafarPrice);
router.use("/plan-icons", serviceIcons(env.IMAGEKIT_PRIVATE_KEY, "plans"));
router.use("/service-icons", serviceIcons(env.IMAGEKIT_PRIVATE_KEY));
router.get("/services", listServices(true));
router.post("/services", saveService);
router.put("/services/:id", saveService);
router.delete("/services/:id", deleteService);
router.use("/faqs", adminFaqs);
router.use("/safar-suraksha/faqs", adminFaqs);

// SafarSuraksha education videos — list, add, edit, delete (featured image is uploaded to ImageKit)
router.get("/education", getEducationVideos);
router.post("/education", uploadThumbnail, createEducationVideo);
router.get("/education/:id", getEducationVideoById);
router.put("/education/:id", uploadThumbnail, updateEducationVideo);
router.delete("/education/:id", deleteEducationVideo);

// Education categories — the admin can edit the category NAMES (the ids are fixed)
router.get("/education-categories", getEducationCategories);
router.put("/education-categories", updateEducationCategories);

// Agents (on-role + off-role) — list, add, edit, and activate / deactivate
router.get("/partner-report", partnerReport);
router.get("/registrations", registrations);
router.patch("/registrations/:id", decideRegistration);
router.get("/agents", getAgents);
router.post("/agents", createAgentByAdmin);
router.get("/agents/:id", getAgentById);
router.put("/agents/:id", updateAgentByAdmin);
router.patch("/agents/:id/status", updateAgentStatus);

// Users (every role) — list, edit (incl. password) and delete
router.post("/sub-admins", authorizeRoles(ROLES.ADMIN), createSubAdmin);
router.get("/staff/:section", staffSummary);
router.get("/users", getUsers);
router.get("/users/:id", getUserById);
router.put("/users/:id", updateUserByAdmin);
router.delete("/users/:id", deleteUserByAdmin);

// Agent referral coupons — list, add, edit, and activate / deactivate
router.get("/coupons", getCoupons);
router.post("/coupons", createCoupon);
router.get("/coupons/:id", getCouponById);
router.put("/coupons/:id", updateCoupon);
router.patch("/coupons/:id/status", updateCouponStatus);

// Drivers registered through "Buy Plan" (with the coupon used, if any) + coupon usage report
router.get("/purchases", purchases);
router.post("/purchases/:id/retry", retryPurchase);
router.get("/driver-registrations", getDriverRegistrations);
router.get("/coupon-usage", getCouponUsage);

// Document uploaded by the admin for a driver registration (stored in ImageKit; re-upload replaces it)
router.post(
  "/driver-registrations/:id/document",
  uploadDocument,
  uploadDriverDocument,
);
router.get("/driver-registrations/:id/document", getDriverDocument);

router.patch("/enquiries/assignment", assignEnquiries);
router.get("/enquiries", getEnquiries);
router.post("/enquiries/:id/follow-ups", addFollowUp);

// Agent withdrawal requests — list, and mark as paid
router.get("/withdrawals", getWithdrawals);
router.patch("/withdrawals/:id/status", updateWithdrawalStatus);

// SafarSuraksha protection plans — list, add, edit (card + hero images are uploaded to ImageKit)
router.get("/safar-suraksha/plans", getAdminSafarSurakshaPlans);
router.post("/safar-suraksha/plans", uploadPlanImages, createSafarSurakshaPlan);
router.get("/safar-suraksha/plans/:id", getAdminSafarSurakshaPlanById);
router.put(
  "/safar-suraksha/plans/:id",
  uploadPlanImages,
  updateSafarSurakshaPlan,
);
router.patch("/safar-suraksha/plans/:id/status", updateSafarSurakshaPlanStatus);
router.delete("/safar-suraksha/plans/:id", deleteSafarSurakshaPlan);

// Lawyered sync: see why a driver is not on Lawyered (GET), and send the missing ones now (POST)
router.get("/lawyered", getLawyeredStatus);
router.post("/lawyered/retry", retryLawyered);

export default router;
