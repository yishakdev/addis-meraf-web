const models = require("../models");

const roundController = {
  getRound: async function (req, res) {
    try {
      const rounds = await models.Round.findAll();

      return res.status(200).send(rounds);
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  createRound: async function (req, res) {
    try {
      const users = await models.User.findAll();

      const currentUser = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const context = {
        pageTitle: "Create Round - Addis Meraf",
        error: req.flash("error"),
        pageId: 8,
        users: users.length,
        avatar: currentUser.avatar,
        name: currentUser.first_name,
        message: req.flash("message"),
      };
      return res.render("admin/rounds/create.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  create: async function (req, res) {
    try {
      const createRound = await models.Round.create({
        title: req.body.title,
        price: req.body.price,
        return: req.body.return,
        commissionAmount: req.body.commission_amount,
      });

      if (createRound) {
        req.flash("message", "Round Created Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  getRounds: async function (req, res) {
    try {
      const userDetails = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const rounds = await models.Round.findAll();

      const context = {
        pageTitle: "Active Rounds - Addis Meraf",
        pageId: 9,
        name: userDetails.first_name,
        avatar: userDetails.avatar,
        error: req.flash("error"),
        message: req.flash("message"),
        rounds: rounds,
      };

      return res.render("admin/rounds/active.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  editRound: async function (req, res) {
    try {
      const round = await models.Round.findOne({
        where: {
          id: req.params.id,
        },
      });

      const userDetails = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const context = {
        pageTitle: "Edit Rounds - Addis Meraf",
        pageId: null,
        name: userDetails.first_name,
        avatar: userDetails.avatar,
        error: req.flash("error"),
        message: req.flash("message"),
        round: round,
      };

      return res.render("admin/rounds/edit.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  edit: async function (req, res) {
    try {
      const updateRound = await models.Round.update(
        {
          title: req.body.title,
          price: req.body.price,
          return: req.body.return,
          commissionAmount: req.body.commission_amount,
        },
        {
          where: {
            id: req.params.id,
          },
        }
      );

      if (updateRound) {
        req.flash("message", "Round Updated Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  deleteRound: async function (req, res) {
    try {
      const deleteRound = await models.Round.destroy({
        where: {
          id: req.params.id,
        },
      });

      if (deleteRound) {
        req.flash("message", "Round Deleted Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
};

module.exports = roundController;
