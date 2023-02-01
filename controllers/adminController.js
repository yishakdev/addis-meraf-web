const models = require("../models");

const adminController = {
  admin: async function (req, res) {
    try {
      const users = await models.User.findAll();

      const currentUser = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const context = {
        pageTitle: "Dashboard - Addis Meraf",
        error: req.flash("error"),
        pageId: 1,
        users: users.length,
        avatar: currentUser.avatar,
        name: currentUser.first_name,
      };
      return res.render("admin/dashboard.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
};

module.exports = adminController;
