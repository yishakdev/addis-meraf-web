const models = require("../models");

const notificationsController = {
  getPendingNotificationFromWeb: async function (req, res) {
    try {
      const user = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });

      // Pending Notifications To Be Approved By Me
      const pendingNotification = await models.Notification.findAll({
        where: {
          receiver_id: req.session.userId,
          status: "pending",
        },
        include: [models.User],
      });

      var pendingNotification2 = null;
      var showReportAlert = false;
      var ekubReceiver = null;

      if (parseInt(user.id) > 7) {
        // Pending To Notifications To Be Approved By Ekub Receiving Person
        const pendingNotification2 = await models.Notification.findOne({
          where: {
            payer_id: req.session.userId,
            status: "pending",
          },
        });

        if (pendingNotification2) {
          if (
            (new Date() - new Date(pendingNotification2.createdAt)) / 3600000 >
            24
          ) {
            showReportAlert = true;

            ekubReceiver = await models.User.findOne({
              where: {
                id: pendingNotification2.receiver_id,
              },
            });
          }
        }
      }

      return res.render("user/notifications/pending", {
        user: user,
        pendingNotifications: pendingNotification,
        showReportAlert: showReportAlert,
        ekubReceiver: ekubReceiver,
        error: req.flash("error"),
        message: req.flash("message"),
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  approvePendingNotificationFromWeb: async function (req, res) {
    try {
      const notification = await models.Notification.findOne({
        where: {
          id: req.params.id,
        },
      });

      if (notification.receiver_id != req.session.userId) {
        req.flash("error", "Something Went Wrong!");
        return res.redirect("back");
      }

      const payerUser = await models.User.findOne({
        where: {
          id: notification.payer_id,
        },
      });

      const receiverUser = await models.User.findOne({
        where: {
          id: notification.receiver_id,
        },
      });

      const nextRound = function (round) {
        if (parseInt(round) < 3) {
          return parseInt(round) + 1;
        } else if (parseInt(round) == 3) {
          return 1;
        }
      };

      // Check If The User Has Paid Commission
      if (
        parseInt(receiverUser.numberOfApprovals) >= 4 &&
        receiverUser.hasPayedCommission == "false" &&
        parseInt(receiverUser.id) > 7
      ) {
        const round = await models.Round.findOne({
          where: {
            title: nextRound(receiverUser.round),
          },
        });

        req.flash(
          "error",
          "You Need To Pay Commission Amount Of ETB " +
            round.commissionAmount +
            " In Order To Approve The Rest Notifications. Click On The Button Below For Paying. <br /> <br /> <a class='btn btn-sm btn-primary' href='/user/payment/pay-commission?amount=" +
            round.commissionAmount +
            "'>Pay Commission</a>"
        );
        return res.redirect("back");
      }

      if (parseInt(receiverUser.numberOfApprovals) >= 7) {
        // Finish Current Round
        await models.User.update(
          {
            hasFinishedCurrentRound: "true",
          },
          {
            where: {
              id: notification.receiver_id,
            },
          }
        );
      }

      // Increase Number Of Approvals
      await models.User.update(
        {
          numberOfApprovals: parseInt(receiverUser.numberOfApprovals) + 1,
        },
        {
          where: {
            id: notification.receiver_id,
          },
        }
      );

      // Approve Notification
      await models.Notification.update(
        {
          status: "active",
        },
        {
          where: {
            id: notification.id,
          },
        }
      );

      // Increase Payer Round
      await models.User.update(
        {
          round: nextRound(payerUser.round),
          hasFinishedCurrentRound: "false",
          hasFinishedCurrentRound: "false",
          numberOfApprovals: 0,
        },
        {
          where: {
            id: notification.payer_id,
          },
        }
      );

      // Increase Receiver Balance
      await models.User.update(
        {
          balance:
            parseInt(receiverUser.balance) +
            parseInt(notification.payed_amount),
        },
        {
          where: {
            id: notification.receiver_id,
          },
        }
      );

      req.flash("message", "Notification Approved Successfully!");
      return res.redirect("back");
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  getActiveNotificationFromWeb: async function (req, res) {
    try {
      const user = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });

      return res.render("user/notifications/active", {
        user: user,
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  getActiveNotificationFromWeb2: async function (req, res) {
    try {
      const activeNotification = await models.Notification.findAll({
        where: {
          receiver_id: req.session.userId,
          status: "active",
        },
        limit: 5,
        offset: parseInt(req.params.offset),
        include: [models.User],
      });

      return res.render("user/notifications/activeNotifications.ejs", {
        activeNotifications: activeNotification,
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  getPendingNotificationsFromAPI: async function (req, res) {
    try {
      const notifications = await models.Notification.findAll({
        where: {
          receiver_id: req.params.id,
          status: "pending",
        },
        include: [models.User],
      });

      return res.status(200).send(notifications);
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  getActiveNotificationsFromAPI: async function (req, res) {
    try {
      const notifications = await models.Notification.findAll({
        where: {
          receiver_id: req.params.id,
          status: "active",
        },
        include: [models.User],
      });

      return res.status(200).send(notifications);
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  approveNotificationFromAPI: async function (req, res) {
    try {
      const notification = await models.Notification.findOne({
        where: {
          id: req.params.id,
        },
      });

      const payerUser = await models.User.findOne({
        where: {
          id: notification.payer_id,
        },
      });

      const receiverUser = await models.User.findOne({
        where: {
          id: notification.receiver_id,
        },
      });

      const nextRound = function (round) {
        if (parseInt(round) < 3) {
          return parseInt(round) + 1;
        } else if (parseInt(round) == 3) {
          return 1;
        }
      };

      if (
        parseInt(receiverUser.numberOfApprovals) >= 4 &&
        receiverUser.hasPayedCommission == "false" &&
        parseInt(receiverUser.id) > 7
      ) {
        const round = await models.Round.findOne({
          where: {
            title: nextRound(receiverUser.round),
          },
        });

        return res.status(400).json({
          messageType: "error",
          message:
            "You Need To Pay Commission Amount Of ETB " +
            round.commissionAmount +
            " In Order To Approve The Rest Notifications. Please click ok to pay. If You Have Already Paid We Are Reviewing Your Request. We Will Get Back To You As Soon As Possible.",
          messageCode: 2,
          amount: Math.ceil(roundTotalPrice * 0.025),
        });
      }

      if (parseInt(receiverUser.numberOfApprovals) >= 7) {
        // Finish Current Round
        await models.User.update(
          {
            hasFinishedCurrentRound: "true",
          },
          {
            where: {
              id: notification.receiver_id,
            },
          }
        );
      }

      // Increase Number Of Approvals
      await models.User.update(
        {
          numberOfApprovals: parseInt(receiverUser.numberOfApprovals) + 1,
        },
        {
          where: {
            id: notification.receiver_id,
          },
        }
      );

      // Approve Notification
      await models.Notification.update(
        {
          status: "active",
        },
        {
          where: {
            id: notification.id,
          },
        }
      );

      // Increase Payer Round
      await models.User.update(
        {
          round: nextRound(payerUser.round),
          hasFinishedCurrentRound: "false",
          hasFinishedCurrentRound: "false",
          numberOfApprovals: 0,
        },
        {
          where: {
            id: notification.payer_id,
          },
        }
      );

      // Increase Receiver Balance
      await models.User.update(
        {
          balance:
            parseInt(receiverUser.balance) +
            parseInt(notification.payed_amount),
        },
        {
          where: {
            id: notification.receiver_id,
          },
        }
      );

      return res.status(200).json({
        messageType: "alert",
        message: "Notification Approved Successfully!",
      });
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
};

module.exports = notificationsController;
