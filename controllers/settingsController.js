const models = require("../models");

const settingsController = {
  settings: async function (req, res) {
    try {
      const currentUser = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const settings = await models.Setting.findOne();

      const context = {
        pageTitle: "Settings - Addis Meraf",
        error: req.flash("error"),
        pageId: 13,
        avatar: currentUser.avatar,
        name: currentUser.first_name,
        message: req.flash("message"),
        settings: settings,
      };
      return res.render("admin/settings.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  updateTermsAndConditions: async function (req, res) {
    try {
      // Update Terms and Conditions

      await models.Setting.update(
        {
          terms_and_conditions: req.body.termsAndConditions,
        },
        {
          where: {
            id: 1,
          },
        }
      );

      req.flash("message", "Updated Successfully!");
      return res.redirect("back");
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
};

module.exports = settingsController;
