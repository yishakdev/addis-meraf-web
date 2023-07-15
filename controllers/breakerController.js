const models = require("../models");

const breakerController = {
  get: async function (req, res) {
    try {
      const currentUser = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const breaks = await models.Breaker.findAll({
        include: [
          { model: models.User, as: "payer" },
          { model: models.User, as: "receiver" },
        ],
      });

      const context = {
        pageTitle: "Breaker - Addis Meraf",
        error: req.flash("error"),
        pageId: 15,
        avatar: currentUser.avatar,
        name: currentUser.first_name,
        breaks: breaks,
        message: req.flash("message"),
      };
      return res.render("admin/breaker.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  approve: async function (req, res) {},
  delete: async function (req, res) {
    try {
      // Decrease Number Of Approvals

      const deleteUser = await models.Breaker.destroy({
        where: {
          id: req.params.id,
        },
      });

      if (deleteUser) {
        req.flash("message", "Payment Break Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
};

module.exports = breakerController;
