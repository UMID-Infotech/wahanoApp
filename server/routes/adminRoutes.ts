import {
  getAgentRequests,
  updateAgentRequestFollowUp,
} from "../controllers/agentRequestController.js";
import express from "express";

import { getAbout, saveAbout } from "../controllers/aboutController.js";
import { getDashboardStats } from "../controllers/adminController.js";
import {
  getWithdrawals,
  updateWithdrawalStatus,
} from "../controllers/adminWithdrawalController.js";
import {
  createCoupon,
  getCouponById,
  getCoupons,
  updateCoupon,
  updateCouponStatus,
} from "../controllers/couponController.js";
import {
  getDriverDocument,
  uploadDriverDocument,
} from "../controllers/driverDocumentController.js";
import {
  getCouponUsage,
  getDriverRegistrations,
} from "../controllers/driverRegistrationController.js";
import {
  createAgentByAdmin,
  getAgentById,
  getAgents,
  updateAgentByAdmin,
  updateAgentStatus,
} from "../controllers/agentController.js";
import {
  getEducationCategories,
  updateEducationCategories,
} from "../controllers/educationCategoryController.js";
import {
  createEducationVideo,
  deleteEducationVideo,
  getEducationVideoById,
  getEducationVideos,
  updateEducationVideo,
} from "../controllers/educationController.js";
import { addFollowUp, getEnquiries } from "../controllers/enquiryController.js";
import {
  getLawyeredStatus,
  retryLawyered,
} from "../controllers/lawyeredAdminController.js";
import {
  createSafarSurakshaFaq,
  deleteSafarSurakshaFaq,
  getSafarSurakshaFaqById,
  getSafarSurakshaFaqs,
  updateSafarSurakshaFaq,
} from "../controllers/safarSurakshaFaqController.js";
import {
  createSafarSurakshaPlan,
  deleteSafarSurakshaPlan,
  getAdminSafarSurakshaPlanById,
  getAdminSafarSurakshaPlans,
  updateSafarSurakshaPlan,
  updateSafarSurakshaPlanStatus,
} from "../controllers/safarSurakshaPlanController.js";
import {
  deleteUserByAdmin,
  getUserById,
  getUsers,
  updateUserByAdmin,
} from "../controllers/userController.js";
import { ROLES } from "../constants/roles.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
import { uploadDocument } from "../middleware/documentUploadMiddleware.js";
import { uploadPlanImages } from "../middleware/planUploadMiddleware.js";
import { uploadThumbnail } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Every route below requires a logged-in admin
router.use(protect, authorizeRoles(ROLES.ADMIN));

router.get("/agent-requests", getAgentRequests);
router.patch("/agent-requests/:id/follow-up", updateAgentRequestFollowUp);

router.get("/dashboard", getDashboardStats);

// About section of the Safar Suraksha website (English + Hindi + Hinglish) — read and save.
// There is only one About section: the first save creates it, later saves edit it.
// Managed from /admin/about and shown in the website's About section.
router.get("/about", getAbout);
router.put("/about", saveAbout);

// SafarSuraksha FAQs (English + Hindi + Hinglish) — list, add, edit, delete.
// Managed from /admin/faqs and shown in the website's Safar Suraksha FAQ section.
router.get("/safar-suraksha/faqs", getSafarSurakshaFaqs);
router.post("/safar-suraksha/faqs", createSafarSurakshaFaq);
router.get("/safar-suraksha/faqs/:id", getSafarSurakshaFaqById);
router.put("/safar-suraksha/faqs/:id", updateSafarSurakshaFaq);
router.delete("/safar-suraksha/faqs/:id", deleteSafarSurakshaFaq);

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
router.get("/agents", getAgents);
router.post("/agents", createAgentByAdmin);
router.get("/agents/:id", getAgentById);
router.put("/agents/:id", updateAgentByAdmin);
router.patch("/agents/:id/status", updateAgentStatus);

// Users (every role) — list, edit (incl. password) and delete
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
router.get("/driver-registrations", getDriverRegistrations);
router.get("/coupon-usage", getCouponUsage);

// Document uploaded by the admin for a driver registration (stored in ImageKit; re-upload replaces it)
router.post(
  "/driver-registrations/:id/document",
  uploadDocument,
  uploadDriverDocument,
);
router.get("/driver-registrations/:id/document", getDriverDocument);

// Contact-form enquiries from /wahano-safar-suraksha — list (with the FULL follow-up history) + add a follow-up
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
