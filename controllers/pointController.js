const models = require("../models");
const Joi = require("joi");

const pointController = {
  withdrawPointFromWeb: async function (req, res) {
    try {
      const user = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });

      return res.render("user/withdraw-point.ejs", {
        user: user,
        error: req.flash("error"),
        message: req.flash("message"),
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  withdrawPointFromWebPost: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        Amount: Joi.number().required(),
      });

      try {
        Joi.attempt(
          {
            Amount: req.body.amount,
          },
          validationSchema
        );
      } catch (err) {
        req.flash("error", err.message);
        return res.redirect("back");
      }

      if (parseInt(req.body.amount) < 500) {
        req.flash("error", "Minimum Withdrawal Amount is 500 Point.");
        return res.redirect("back");
      }

      // Check Point
      const user = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });

      if (
        parseInt(req.body.amount) > parseInt(user.point) ||
        parseInt(user.point) == 0
      ) {
        req.flash("error", "Insufficient Balance!");
        return res.redirect("back");
      } else {
        // Check If The User Has Unapproved Withdrawal Request
        const checkWithdrawal = await models.Withdrawal.findOne({
          where: {
            user_id: req.session.userId,
            status: "pending",
          },
        });

        if (checkWithdrawal) {
          req.flash(
            "error",
            "You Have Already Made a Withdrawal Request. Please Wait While We Process It."
          );
          return res.redirect("back");
        } else {
          const createWithdrawal = await models.Withdrawal.create({
            user_id: req.session.userId,
            amount: req.body.amount,
            status: "pending",
          });

          if (createWithdrawal) {
            req.flash(
              "message",
              "You Have Successfully Made a Withdrawal Request. Please Wait While We Will Process Your Request."
            );
            return res.redirect("back");
          }
        }
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  withdrawPoint: async function (req, res) {
    try {
      const currentUser = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const withdrawals = await models.Withdrawal.findAll({
        where: {
          status: "pending",
        },
        include: [models.User],
      });

      const context = {
        pageTitle: "Point Withdrawal - Addis Meraf",
        error: req.flash("error"),
        pageId: 12,
        avatar: currentUser.avatar,
        name: currentUser.first_name,
        message: req.flash("message"),
        withdrawals: withdrawals,
      };
      return res.render("admin/point-withdrawal.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  done: async function (req, res) {
    try {
      const withdrawal = await models.Withdrawal.findOne({
        where: {
          id: req.params.id,
        },
      });

      // Deduct The Point From The User Balance
      const user = await models.User.findOne({
        where: {
          id: withdrawal.user_id,
        },
      });

      const point = parseInt(user.point) - parseInt(withdrawal.amount);

      const updateBalance = await models.User.update(
        {
          point: point,
        },
        {
          where: {
            id: withdrawal.user_id,
          },
        }
      );

      // Delete The Withdrawal Request
      const deleteWithdrawal = await models.Withdrawal.destroy({
        where: {
          id: req.params.id,
        },
      });

      req.flash("message", "Withdrawal Finished!");
      return res.redirect("back");
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  withdrawPointFromAPI: async function (req, res) {
    try {
      if (parseInt(req.body.amount) < 500) {
        return res.status(400).json({
          messageType: "error",
          message: "Minimum Withdrawal Amount is 500 Point.",
        });
      }

      // Check Point
      const user = await models.User.findOne({
        where: {
          id: req.body.id,
        },
      });

      if (
        parseInt(req.body.amount) > parseInt(user.point) ||
        parseInt(user.point) == 0
      ) {
        return res.status(400).json({
          messageType: "error",
          message: "Insufficient Balance!",
        });
      } else {
        // Check If The User Has Unapproved Withdrawal Request
        const checkWithdrawal = await models.Withdrawal.findOne({
          where: {
            user_id: req.body.id,
            status: "pending",
          },
        });

        if (checkWithdrawal) {
          return res.status(400).json({
            messageType: "error",
            message:
              "You Have Already Made a Withdrawal Request. Please Wait While We Process It.",
          });
        } else {
          const createWithdrawal = await models.Withdrawal.create({
            user_id: req.body.id,
            amount: req.body.amount,
            status: "pending",
          });

          if (createWithdrawal) {
            return res.status(201).json({
              messageType: "alert",
              message:
                "You Have Successfully Made a Withdrawal Request. Please Wait While We Will Process Your Request.",
            });
          }
        }
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
};

module.exports = pointController;
