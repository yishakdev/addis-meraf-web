const models = require("../models");

const bankController = {
  getBank: async function (req, res) {
    try {
      const bank = await models.Bank.findOne();

      const currentUser = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const context = {
        pageTitle: "Bank - Addis Meraf",
        error: req.flash("error"),
        pageId: 10,
        avatar: currentUser.avatar,
        name: currentUser.first_name,
        bank: bank,
        message: req.flash("message"),
      };
      return res.render("admin/bank.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  update: async function (req, res) {
    try {
      const updateBank = await models.Bank.update(
        {
          bankName: req.body.bankName,
          bankHolderName: req.body.bankHolderName,
          bankAccountNumber: req.body.bankAccountNumber,
        },
        {
          where: {
            id: 1,
          },
        }
      );

      if (updateBank) {
        req.flash("message", "Bank Updated Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  getBanksFromAPI: async function (req, res) {
    try {
      const banks = await models.Bank.findOne();

      return res.status(200).send(banks);
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
};

module.exports = bankController;
