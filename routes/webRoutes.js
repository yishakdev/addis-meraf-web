const express = require("express");
const router = express.Router();

const publicController = require("../controllers/publicController");
const authController = require("../controllers/authController");
const uploadRegFiles = require("../middlewares/uploadRegFiles");
const hasAuthWeb = require("../middlewares/hasAuthWeb");
const userController = require("../controllers/userController");
const pointController = require("../controllers/pointController");
const notificationsController = require("../controllers/notificationsController");
const paymentController = require("../controllers/paymentController");
const uploadReceipt = require("../middlewares/uploadReceipt");
const reportController = require("../controllers/reportController");
const hasAuthAdmin = require("../middlewares/hasAuthAdmin");
const adminController = require("../controllers/adminController");
const usersController = require("../controllers/usersController");
const agentController = require("../controllers/agentController");
const adController = require("../controllers/adController");
const roundController = require("../controllers/roundController");
const bankController = require("../controllers/bankController");
const uploadAd = require("../middlewares/uploadAd");
const settingsController = require("../controllers/settingsController");
const breakerController = require("../controllers/breakerController");

// Public
router.get("/", publicController.homePage);
router.post("/contact", publicController.contactForm);
router.get("/terms-and-conditions", publicController.termsAndConditions);
// End Public

// User
router.get("/user/register", authController.registerFromWeb);
router.post(
  "/user/register",
  uploadRegFiles.fields([
    { name: "avatar", maxCount: 1 },
    { name: "receipt", maxCount: 1 },
    // { name: "roundReceipt", maxCount: 1 },
  ]),
  authController.registerFromWebPost
);
router.get("/user/wait-for-approval", authController.waitForApproval);
router.get("/user/login", authController.loginFromWeb);
router.post("/user/login", authController.loginFromWebPost);
router.get("/user/logout", authController.logout);
router.get("/user/forgot-password", authController.forgotPasswordFromWeb);
router.post("/user/forgot-password", authController.forgotPasswordFromWebPost);
router.get("/user", hasAuthWeb, userController.home);
router.get("/user/profile", hasAuthWeb, userController.profile);
router.get("/user/edit-profile", hasAuthWeb, userController.editProfileFromWeb);
router.post(
  "/user/edit-profile",
  hasAuthWeb,
  userController.editProfileFromWebPost
);
router.get("/user/refer", hasAuthWeb, userController.referUser);
// End User

// Points
router.get(
  "/user/points/withdraw",
  hasAuthWeb,
  pointController.withdrawPointFromWeb
);
router.post(
  "/user/points/withdraw",
  hasAuthWeb,
  pointController.withdrawPointFromWebPost
);
// End Points

// Notifications
router.get(
  "/user/notifications/active",
  hasAuthWeb,
  notificationsController.getActiveNotificationFromWeb
);
router.get(
  "/user/notifications/pending",
  hasAuthWeb,
  notificationsController.getPendingNotificationFromWeb
);
router.get(
  "/user/notifications/approve/:id",
  hasAuthWeb,
  notificationsController.approvePendingNotificationFromWeb
);
router.get(
  "/user/notifications/active/:offset",
  hasAuthWeb,
  notificationsController.getActiveNotificationFromWeb2
);
// End Notifications

// Payment
router.get(
  "/user/payment/pay-commission",
  hasAuthWeb,
  paymentController.payCommissionFromWeb
);
router.post(
  "/user/payment/pay-commission",
  hasAuthWeb,
  uploadReceipt.single("receipt"),
  paymentController.payCommissionFromWebPost
);
router.get(
  "/user/payment/pay/:round",
  hasAuthWeb,
  paymentController.payFromWeb
);
router.post(
  "/user/payment/pay/:round",
  hasAuthWeb,
  uploadReceipt.single("receipt"),
  paymentController.payFromWebPost
);
// End Payment

// Report
router.get("/user/report", hasAuthWeb, reportController.reportFromWeb);
// End Report

// Admin
router.get("/admin/login", authController.adminLogin);
router.post("/admin/login", authController.adminLoginPost);
router.get("/admin/logout", hasAuthAdmin, authController.adminLogout);
router.get("/admin", hasAuthAdmin, adminController.admin);
// End Admin

// Users
router.get("/admin/users/active", hasAuthAdmin, usersController.activeUsers);
router.get("/admin/users/new", hasAuthAdmin, usersController.newUsers);
router.get("/admin/users/pending", hasAuthAdmin, usersController.pendingUsers);
router.get(
  "/admin/users/referred/:referralCode",
  hasAuthAdmin,
  usersController.getReferredUsers
);
router.get("/admin/users/approve/:id", hasAuthAdmin, usersController.approve);
router.get("/admin/users/delete/:id", hasAuthAdmin, usersController.delete);
// End Users

// Agents
router.get("/admin/agents/active", hasAuthAdmin, agentController.activeAgents);
router.get(
  "/admin/agents/pending",
  hasAuthAdmin,
  agentController.pendingAgents
);
// End Agents

// Ad
router.get("/admin/ad", hasAuthAdmin, adController.getAdAdmin);
router.get("/admin/ad/delete/:id", hasAuthAdmin, adController.deleteAd);
router.post(
  "/admin/ad",
  hasAuthAdmin,
  uploadAd.single("ad"),
  adController.addImage
);
// End Ad

// Round
router.get("/admin/rounds/create", hasAuthAdmin, roundController.createRound);
router.post("/admin/rounds/create", hasAuthAdmin, roundController.create);
router.get("/admin/rounds/active", hasAuthAdmin, roundController.getRounds);
router.get("/admin/rounds/edit/:id", hasAuthAdmin, roundController.editRound);
router.post("/admin/rounds/edit/:id", hasAuthAdmin, roundController.edit);
router.get(
  "/admin/rounds/delete/:id",
  hasAuthAdmin,
  roundController.deleteRound
);
// End Round

// Bank
router.get("/admin/bank", hasAuthAdmin, bankController.getBank);
router.post("/admin/bank", hasAuthAdmin, bankController.update);
// End Bank

// Payment
router.get("/admin/payments", hasAuthAdmin, paymentController.getPayments);
router.get(
  "/admin/payments/approve/:id",
  hasAuthAdmin,
  paymentController.approve
);
router.get(
  "/admin/payments/delete/:id",
  hasAuthAdmin,
  paymentController.deletePayment
);
// End Payment

// Reports
router.get("/admin/reports/pending", hasAuthAdmin, reportController.getReports);
router.get("/admin/reports/done/:id", hasAuthAdmin, reportController.delete);
// End Reports

// Points
router.get(
  "/admin/point-withdrawal/pending",
  hasAuthAdmin,
  pointController.withdrawPoint
);
router.get(
  "/admin/point-withdrawal/done/:id",
  hasAuthAdmin,
  pointController.done
);
// End Points

// Settings
router.get("/admin/settings", hasAuthAdmin, settingsController.settings);
router.post(
  "/admin/settings/updateTermsAndConditions",
  hasAuthAdmin,
  settingsController.updateTermsAndConditions
);
// End Settings

// Breaker
router.get("/admin/breaker", hasAuthAdmin, breakerController.get);
router.get(
  "/admin/breaker/approve/:id",
  hasAuthAdmin,
  breakerController.approve
);
router.get("/admin/breaker/delete/:id", hasAuthAdmin, breakerController.delete);
// End Breaker

module.exports = router;
