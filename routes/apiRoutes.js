const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const uploadRegFiles = require("../middlewares/uploadRegFiles");
const userController = require("../controllers/userController");
const hasAuthAPI = require("../middlewares/hasAuthAPI");
const adController = require("../controllers/adController");
const roundController = require("../controllers/roundController");
const bankController = require("../controllers/bankController");
const paymentController = require("../controllers/paymentController");
const uploadReceipt = require("../middlewares/uploadReceipt");
const notificationsController = require("../controllers/notificationsController");
const reportController = require("../controllers/reportController");
const pointController = require("../controllers/pointController");

// User
router.post("/user/checkReferralCode", authController.checkReferralCode);
router.post("/user/checkPhone", authController.checkPhone);
router.post(
  "/user/register",
  uploadRegFiles.fields([
    { name: "avatar", maxCount: 1 },
    { name: "receipt", maxCount: 1 },
    { name: "roundReceipt", maxCount: 1 },
  ]),
  authController.registerFromAPI
);
router.post("/user/login", authController.loginFromAPI);
router.post("/user/getUserDetails", hasAuthAPI, authController.getUserDetails);
router.post("/user/edit", hasAuthAPI, userController.editProfileFromAPI);
router.post("/user/resetPassword/", authController.resetPasswordFromAPI);
// End User

// Ad
router.post("/ads", hasAuthAPI, adController.getAdsFromAPI);
// End Ad

// Round
router.post("/rounds", hasAuthAPI, roundController.getRound);
// End Round

// Bank
router.post("/banks", bankController.getBanksFromAPI);
// End Bank

// Pay
router.post(
  "/pay",
  uploadReceipt.single("receipt"),
  hasAuthAPI,
  paymentController.payFromAPI
);
router.post(
  "/paidUserDetails",
  hasAuthAPI,
  paymentController.getPaidUserDetails
);
router.post(
  "/payCommission",
  uploadReceipt.single("receipt"),
  hasAuthAPI,
  paymentController.payCommissionFromAPI
);
// End Pay

// Notification
router.post(
  "/notifications/pending/:id",
  hasAuthAPI,
  notificationsController.getPendingNotificationsFromAPI
);
router.post(
  "/notifications/active/:id",
  hasAuthAPI,
  notificationsController.getActiveNotificationsFromAPI
);
router.post(
  "/notifications/approve/:id",
  hasAuthAPI,
  notificationsController.approveNotificationFromAPI
);
router.post(
  "/notifications/report/:id",
  hasAuthAPI,
  reportController.reportFromAPI
);
// End Notification

// Withdrawal
router.post(
  "/points/withdraw",
  hasAuthAPI,
  pointController.withdrawPointFromAPI
);
// End Withdrawal

module.exports = router;
