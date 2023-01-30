const axios = require("axios");
const models = require("../models");

const publicController = {
  homePage: async function (req, res) {
    try {
      return res.render("landing/index.ejs", {
        message: req.flash("message"),
      });
    } catch (err) {
      return res.render("landing/500.ejs");
    }
  },
  contactForm: async function (req, res) {
    try {
      const messageText = `*Name: ${req.body.name} *Email: ${req.body.email} *Phone: ${req.body.phone} *Message: ${req.body.message}`;

      const request = await axios.get(
        `https://api.telegram.org/bot${process.env.TG_BOT_TOKEN}/sendMessage?chat_id=@addis_meraf&text=${messageText}`
      );

      if (request) {
        req.flash("message", "Message Sent Successfully!");
        return res.redirect("/#contact");
      }
    } catch (err) {
      return res.render("landing/500.ejs");
    }
  },
  termsAndConditions: async function (req, res) {
    try {
      const settings = await models.Setting.findOne();
      return res.render("landing/terms-and-conditions.ejs", {
        termsAndConditions: settings.terms_and_conditions,
      });
    } catch (err) {
      return res.render("landing/500.ejs");
    }
  },
};

module.exports = publicController;
