const models = require("../models");

const adController = {
  getAdAdmin: async function (req, res) {
    try {
      const currentUser = await models.User.findOne({
        where: {
          id: req.session.adminUserId,
        },
      });

      const ads = await models.Ad.findAll();

      const context = {
        pageTitle: "Ad - Addis Meraf",
        error: req.flash("error"),
        pageId: 7,
        avatar: currentUser.avatar,
        name: currentUser.first_name,
        ads: ads,
        message: req.flash("message"),
      };
      return res.render("admin/ad.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  deleteAd: async function (req, res) {
    try {
      const deleteAd = await models.Ad.destroy({
        where: {
          id: req.params.id,
        },
      });

      if (deleteAd) {
        req.flash("message", "Ad Deleted Successfully!");
        return res.redirect("back");
      }
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  addImage: async function (req, res) {
    try {
      // Check If There Is Free Space
      const ads = await models.Ad.findAll();

      if (ads.length == 5) {
        req.flash("error", "You Can Only Add Upto 5 Images!");
        return res.redirect("back");
      }

      const createAd = await models.Ad.create({
        image: req.file.filename,
      });

      req.flash("message", "Image Inserted Successfully!");
      return res.redirect("back");
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  getAdsFromAPI: async function (req, res) {
    try {
      const ads = await models.Ad.findAll();

      return res.status(200).send(ads);
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
};

module.exports = adController;
