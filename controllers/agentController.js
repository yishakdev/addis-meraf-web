const models = require("../models");

const agentController = {
  activeAgents: async function (req, res) {
    try {
      const userDetails = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const users = await models.User.findAll({
        where: {
          role: "agent",
          status: "active",
        },
      });

      const context = {
        pageTitle: "Active Agents - Addis Meraf",
        pageId: 6,
        name: userDetails.first_name,
        avatar: userDetails.avatar,
        error: req.flash("error"),
        message: req.flash("message"),
        users: users,
      };
      return res.render("admin/agents/active.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  pendingAgents: async function (req, res) {
    try {
      const userDetails = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const users = await models.User.findAll({
        where: {
          role: "agent",
          status: "pending",
        },
      });

      const context = {
        pageTitle: "Pending Agents - Addis Meraf",
        pageId: 13,
        name: userDetails.first_name,
        avatar: userDetails.avatar,
        error: req.flash("error"),
        message: req.flash("message"),
        users: users,
      };
      return res.render("admin/agents/pending.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
};

module.exports = agentController;
