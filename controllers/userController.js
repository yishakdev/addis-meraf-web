const models = require("../models");
const Joi = require("joi");

const userController = {
  home: async function (req, res) {
    try {
      const user = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });

      const ads = await models.Ad.findAll();

      const rounds = await models.Round.findAll();

      return res.render("user/home", {
        user: user,
        ads: ads,
        rounds: rounds,
        error: req.flash("error"),
        message: req.flash("message"),
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  profile: async function (req, res) {
    try {
      const user = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });
      return res.render("user/profile.ejs", {
        user: user,
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  editProfileFromWeb: async function (req, res) {
    try {
      const user = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });

      return res.render("user/edit-profile.ejs", {
        user: user,
        error: req.flash("error"),
        message: req.flash("message"),
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  editProfileFromWebPost: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        "First Name": Joi.string().required(),
        "Last Name": Joi.string().required(),
        "Bank Name": Joi.string().required(),
        "Account Holder Name": Joi.string().required(),
        "Account Number": Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            "First Name": req.body.first_name,
            "Last Name": req.body.last_name,
            "Bank Name": req.body.bank_name,
            "Account Holder Name": req.body.account_holder_name,
            "Account Number": req.body.account_number,
          },
          validationSchema
        );
      } catch (err) {
        req.flash("error", err.message);
        return res.redirect("back");
      }

      const updateUser = await models.User.update(
        {
          first_name: req.body.first_name,
          last_name: req.body.last_name,
          bank_name: req.body.bank_name,
          account_holder_name: req.body.account_holder_name,
          account_number: req.body.account_number,
        },
        {
          where: {
            id: req.session.userId,
          },
        }
      );

      if (updateUser) {
        req.flash("message", "Updated Successfully!");
        res.redirect("back");
      }
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  referUser: async function (req, res) {
    try {
      const user = await models.User.findOne({
        where: {
          id: req.session.userId,
        },
      });

      return res.render("user/refer-user", {
        user: user,
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  editProfileFromAPI: async function (req, res) {
    try {
      const update = await models.User.update(
        {
          first_name: req.body.first_name,
          last_name: req.body.last_name,
          phone: req.body.phone,
          bank_name: req.body.bank_name,
          account_holder_name: req.body.account_holder_name,
          account_number: req.body.account_number,
        },
        {
          where: {
            id: req.body.id,
          },
        }
      );

      const user = await models.User.findOne({
        where: {
          id: req.body.id,
        },
      });

      if (update) {
        return res.status(200).json({
          messageType: "alert",
          message: "User updated successfully",
          user: user,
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

module.exports = userController;
