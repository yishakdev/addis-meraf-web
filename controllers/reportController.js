const models = require("../models");

const reportController = {
  reportFromWeb: async function (req, res) {
    try {
      const reporterUser = req.query.reporterUser;
      const reportedUser = req.query.reportedUser;

      // Create Report
      const createReport = await models.Report.create({
        reporter_id: reporterUser,
        reported_id: reportedUser,
        status: "pending",
      });

      if (createReport) {
        req.flash(
          "message",
          "You Have Successfully Reported. We Will Get Back To You As Soon As Possible."
        );
        return res.redirect("back");
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  getReports: async function (req, res) {
    try {
      const currentUser = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const reports = await models.Report.findAll({
        where: {
          status: "pending",
        },
        include: [
          { model: models.User, as: "reporter" },
          { model: models.User, as: "reported" },
        ],
      });

      const context = {
        pageTitle: "Reports - Addis Meraf",
        error: req.flash("error"),
        pageId: 14,
        avatar: currentUser.avatar,
        name: currentUser.first_name,
        reports: reports,
        message: req.flash("message"),
      };
      return res.render("admin/report.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  delete: async function (req, res) {
    try {
      const deleteReport = await models.Report.destroy({
        where: {
          id: req.params.id,
        },
      });

      if (deleteReport) {
        req.flash("message", "Report Finished Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  reportFromAPI: async function (req, res) {
    try {
      const createReport = await models.Report.create({
        reporter_id: req.body.reporter,
        reported_id: req.body.reported,
        status: "pending",
      });

      if (createReport) {
        return res.status(200).json({
          messageType: "alert",
          message:
            "Reported successfully. We will get back to You as soon as possible.",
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

module.exports = reportController;
