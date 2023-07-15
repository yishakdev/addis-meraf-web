const models = require("../models");

const paymentController = {
  payCommissionFromWeb: async function (req, res) {
    try {
      const user = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });

      const bank = await models.Bank.findOne();

      return res.render("user/pay-commission.ejs", {
        user: user,
        error: req.flash("error"),
        message: req.flash("message"),
        bank: bank,
        amount: req.query.amount,
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  payCommissionFromWebPost: async function (req, res) {
    try {
      // Check If The User Has Already Made A Payment Request
      const payment = await models.Payment.findOne({
        where: {
          user_id: req.session.userId,
          status: "pending",
        },
      });

      if (payment) {
        req.flash("error", "You Have Already Made A Payment Request!.");
        return res.redirect("back");
      }

      // Create Payment
      const createPayment = await models.Payment.create({
        user_id: req.session.userId,
        receipt: req.file.filename,
        amount: req.body.amount,
        status: "pending",
      });

      if (createPayment) {
        req.flash(
          "message",
          "You Have Made A Payment Request Successfully. We Are Reviewing Your Request. You Can Approve The Rest Notifications Once Your Payment Is Approved. Note That This Process May Take Upto 24 Hours."
        );
        return res.redirect("back");
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  payFromWeb: async function (req, res) {
    // try {
    const user = await models.User.findOne({
      where: {
        id: req.session.userId,
      },
    });

    // Check If The User Can Pay
    if (parseInt(req.session.userId) <= 7) {
      req.flash("error", "You Cannot Pay!");
      return res.redirect("back");
    }

    // Check If The User Has Made A Payment Request
    const checkNotification = await models.Notification.findOne({
      where: {
        payer_id: req.session.userId,
        status: "pending",
      },
    });

    if (checkNotification) {
      req.flash(
        "error",
        "You Have Already Made a Payment Request. Please Wait For The User To Approve!"
      );
      return res.redirect("back");
    }

    // // Check If The User Has Finished Current Round
    // if (
    //   user.hasFinishedCurrentRound != "true"
    //   // &&
    //   // user.hasPayedCommission == "true"
    // ) {
    //   req.flash("error", "You Need To Finish Your Current Round First!");
    //   return res.redirect("back");
    // }

    // Check If The User Is Starting The Correct Round
    const rounds = await models.User.findAll();

    const nextRound = function (round) {
      if (parseInt(round) < rounds.length) {
        return parseInt(round) + 1;
      } else if (parseInt(round) == rounds.length) {
        return 1;
      }
    };

    if (parseInt(req.params.round) != nextRound(user.round)) {
      req.flash(
        "error",
        "You Need To Finish Round " + nextRound(user.round) + " First!"
      );
      return res.redirect("back");
    }

    const allUsers = await models.User.findAll({
      where: {
        status: "active",
      },
    });
    var index = allUsers.findIndex((obj) => obj.id == req.session.userId);

    var index = index + 1;

    const paidUserIndex = Math.floor(index / 4);

    // 244 - 122
    var paidUser = allUsers[paidUserIndex - 1 - 122];

    if (paidUser.hasFinishedCurrentRound == "true") {
      paidUser = undefined;
    }

    const round = await models.Round.findOne({
      where: {
        id: req.params.round,
      },
    });

    return res.render("user/pay.ejs", {
      user: user,
      error: req.flash("error"),
      message: req.flash("message"),
      paidUser: paidUser,
      round: req.params.round,
      amountToPay: round.price,
    });
    // } catch (err) {
    //   return res.send("Something Went Wrong!");
    // }
  },
  payFromWebPost: async function (req, res) {
    try {
      const checkNotification = await models.Notification.findOne({
        where: {
          payer_id: req.session.userId,
          status: "pending",
        },
      });

      if (checkNotification) {
        req.flash(
          "error",
          "You Have Already Made a Payment Request. Please Wait For The User To Approve!"
        );
        return res.redirect("back");
      }

      const allUsers = await models.User.findAll({
        where: {
          status: "active",
        },
      });
      var index = allUsers.findIndex((obj) => obj.id == req.session.userId);
      var index = index + 1;
      const paidUserIndex = Math.floor(index / 4);
      const paidUser = allUsers[paidUserIndex - 1 - 122];

      // Increase The Number Of Approvals Here //

      const paidUserr = await models.User.findOne({
        where: {
          id: paidUser.id,
        },
      });

      await models.User.update(
        {
          numberOfApprovals: parseInt(paidUserr.numberOfApprovals) + 1,
        },
        {
          where: {
            id: paidUser.id,
          },
        }
      );

      if (parseInt(paidUserr.numberOfApprovals) + 1 >= 2) {
        // Finish Current Round
        await models.User.update(
          {
            hasFinishedCurrentRound: "true",
          },
          {
            where: {
              id: paidUser.id,
            },
          }
        );
      }

      // // //

      if (req.body.type == "breaker") {
        const createBreaker = await models.Breaker.create({
          payer_id: req.session.userId,
          receiver_id: paidUser.id,
          payed_amount: req.body.amount,
          receipt: req.file.filename,
        });

        if (createBreaker) {
          req.flash(
            "message",
            "You Have Made Payment Request Successfully. Your Request Will Be Reviewed And Approved Within 24 Hours."
          );
          return res.redirect("/user");
        }
      } else {
        const createNotification = await models.Notification.create({
          payer_id: req.session.userId,
          receiver_id: paidUser.id,
          status: "pending",
          payed_amount: req.body.amount,
          round: req.body.round,
          receipt: req.file.filename,
        });

        if (createNotification) {
          req.flash(
            "message",
            "You Have Made Payment Request Successfully. Your Request Will Be Reviewed And Approved Within 24 Hours."
          );
          return res.redirect("/user");
        }
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  getPayments: async function (req, res) {
    try {
      const currentUser = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const payments = await models.Payment.findAll({
        where: {
          status: "pending",
        },
        include: [models.User],
      });

      const context = {
        pageTitle: "Payments - Addis Meraf",
        error: req.flash("error"),
        pageId: 11,
        avatar: currentUser.avatar,
        name: currentUser.first_name,
        payments: payments,
        message: req.flash("message"),
      };
      return res.render("admin/payments.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  approve: async function (req, res) {
    try {
      const payment = await models.Payment.findOne({
        where: {
          id: req.params.id,
        },
      });

      const updateUser = await models.User.update(
        {
          hasPayedCommission: "true",
        },
        {
          where: {
            id: payment.user_id,
          },
        }
      );

      if (updateUser) {
        await models.Payment.update(
          {
            status: "active",
          },
          {
            where: {
              id: payment.id,
            },
          }
        );

        req.flash("message", "Payment Approved Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  deletePayment: async function (req, res) {
    try {
      const deleteUser = await models.Payment.destroy({
        where: {
          id: req.params.id,
        },
      });

      if (deleteUser) {
        req.flash("message", "Payment Deleted Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  payFromAPI: async function (req, res) {
    try {
      // Check If the user has already paid
      const checkNotification = await models.Notification.findOne({
        where: {
          payer_id: req.body.id,
          status: "pending",
        },
      });

      if (checkNotification) {
        return res.status(500).json({
          messageType: "error",
          message:
            "You Have Already Made a Payment Request. Please Wait For The User To Approve!",
        });
      }

      const allUsers = await models.User.findAll({
        where: {
          status: "active",
        },
      });

      var index = allUsers.findIndex((obj) => obj.id == req.body.id);

      var index = index + 1;

      const paidUserIndex = Math.floor(index / 4);

      // 244 - 122
      const paidUser = allUsers[paidUserIndex - 1 - 122];

      // Increase The Number Of Approvals Here //

      const paidUserr = await models.User.findOne({
        where: {
          id: paidUser.id,
        },
      });

      await models.User.update(
        {
          numberOfApprovals: parseInt(paidUserr.numberOfApprovals) + 1,
        },
        {
          where: {
            id: paidUser.id,
          },
        }
      );

      if (parseInt(paidUserr.numberOfApprovals) + 1 >= 2) {
        // Finish Current Round
        await models.User.update(
          {
            hasFinishedCurrentRound: "true",
          },
          {
            where: {
              id: paidUser.id,
            },
          }
        );
      }

      // // //

      if (req.body.type == "breaker") {
        const createBreaker = await models.Breaker.create({
          payer_id: req.session.userId,
          receiver_id: paidUser.id,
          payed_amount: req.body.amount,
          receipt: req.file.filename,
        });

        if (createBreaker) {
          return res.status(201).json({
            messageType: "alert",
            message:
              "You have made payment successfully. Your payment will be reviewed and approved within 24 hours.",
          });
        }
      } else {
        const createNotification = await models.Notification.create({
          payer_id: req.session.userId,
          receiver_id: paidUser.id,
          status: "pending",
          payed_amount: req.body.amount,
          round: req.body.round,
          receipt: req.file.filename,
        });

        if (createNotification) {
          return res.status(201).json({
            messageType: "alert",
            message:
              "You have made payment successfully. Your payment will be reviewed and approved within 24 hours.",
          });
        }
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  getPaidUserDetails: async function (req, res) {
    try {
      var allUsers = await models.User.findAll({
        where: {
          status: "active",
        },
      });

      if (req.body.id == null) {
        index = allUsers.length + 1;

        const paidUserIndex = Math.floor(index / 4);

        const paidUser = allUsers[paidUserIndex - 1 - 122];

        if (paidUser.hasFinishedCurrentRound == "true") {
          return res.status(200).send("null");
        }

        return res.status(200).send(paidUser);
      } else {
        var index = allUsers.findIndex(
          (obj) => obj.id == parseInt(req.body.id)
        );

        index = index + 1;

        const paidUserIndex = Math.floor(index / 4);

        const paidUser = allUsers[paidUserIndex - 1 - 122];

        if (paidUser.hasFinishedCurrentRound == "true") {
          return res.status(200).send("null");
        }

        return res.status(200).send(paidUser);
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  payCommissionFromAPI: async function (req, res) {
    try {
      const checkPayment = await models.Payment.findOne({
        where: {
          user_id: req.body.id,
          status: "pending",
        },
      });

      if (checkPayment) {
        return res.status(400).json({
          messageType: "error",
          message:
            "You have already made a payment please wait until we will get back to you!.",
        });
      }

      const createPayment = await models.Payment.create({
        user_id: req.body.id,
        receipt: req.file.filename,
        amount: req.body.amount,
        status: "pending",
      });

      if (createPayment) {
        return res.status(201).json({
          messageType: "alert",
          message:
            "We are reviewing Your payment. So will get back to you as soon as possible.",
        });
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
};

module.exports = paymentController;
