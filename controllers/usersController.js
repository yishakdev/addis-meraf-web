const models = require("../models");
const axios = require("axios");

const usersController = {
  activeUsers: async function (req, res) {
    try {
      const userDetails = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const users = await models.User.findAll({
        where: {
          role: ["user", "admin"],
          status: "active",
        },
      });

      const context = {
        pageTitle: "Active Users - Addis Meraf",
        pageId: 4,
        name: userDetails.first_name,
        avatar: userDetails.avatar,
        error: req.flash("error"),
        message: req.flash("message"),
        users: users,
      };
      return res.render("admin/users/active.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  newUsers: async function (req, res) {
    try {
      const userDetails = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const users = await models.User.findAll({
        where: {
          role: ["user", "admin"],
          status: "new",
        },
      });

      const context = {
        pageTitle: "New Users - Addis Meraf",
        pageId: 2,
        name: userDetails.first_name,
        avatar: userDetails.avatar,
        error: req.flash("error"),
        message: req.flash("message"),
        users: users,
      };
      return res.render("admin/users/new.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  getReferredUsers: async function (req, res) {
    try {
      const users = await models.User.findAll({
        where: {
          referred_by: req.params.referralCode,
        },
      });

      const context = {
        users,
      };

      return res.render("admin/users/referred.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  pendingUsers: async function (req, res) {
    try {
      const userDetails = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const users = await models.User.findAll({
        where: {
          role: ["user", "admin"],
          status: "pending",
        },
      });

      const context = {
        pageTitle: "Pending Users - Addis Meraf",
        pageId: 3,
        name: userDetails.first_name,
        avatar: userDetails.avatar,
        error: req.flash("error"),
        message: req.flash("message"),
        users: users,
      };
      return res.render("admin/users/pending.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  approve: async function (req, res) {
    try {
      const updateUser = await models.User.update(
        {
          status: "active",
        },
        {
          where: {
            id: req.params.id,
          },
        }
      );

      const user = await models.User.findOne({
        where: {
          id: req.params.id,
        },
      });

      if (updateUser) {
        const request = await axios.get(
          "https://api.telegram.org/bot5689990042:AAEtaEJ8OzAACoaU8XBJeI_L4aJ3yTkx568/sendMessage?chat_id=@addis_meraf&text='Latest User Referral Code: " +
            user.referral_code +
            "'"
        );

        if (request) {
          req.flash("message", "User Approved Successfully!");
          return res.redirect("back");
        }
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  delete: async function (req, res) {
    try {
      const deleteUser = await models.User.destroy({
        where: {
          id: req.params.id,
        },
      });

      if (deleteUser) {
        req.flash("message", "User Deleted Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
};

module.exports = usersController;
