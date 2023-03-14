const models = require("../models");
const { v4: uuid } = require("uuid");
const bcrypt = require("bcrypt");
const QRCode = require("qrcode");
const Joi = require("joi");

const authController = {
  registerFromWeb: async function (req, res) {
    try {
      if (req.session.hasAuth == true) {
        return res.redirect("/user");
      }

      const bank = await models.Bank.findOne();

      const allUsers = await models.User.findAll();
      const myId = allUsers.length + 1;

      const paidUserIndex = Math.floor(myId / 8);

      var paidUser = allUsers[paidUserIndex - 1];

      if (paidUser.hasFinishedCurrentRound == "true") {
        paidUser = undefined;
      }

      return res.render("user/register.ejs", {
        bank: bank,
        paidUser: paidUser,
        referred_by: req.query.referred_by,
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  registerFromWebPost: async function (req, res) {
    try {
      var qr_code_filename = uuid();

      // Create User
      const createUser = await models.User.create({
        first_name: req.body.first_name,
        last_name: req.body.last_name,
        phone: req.body.phone,
        password: (await bcrypt.hash(req.body.password, 10)).toString(),
        avatar: req.files.avatar[0].filename,
        role: "user",
        referral_code: (
          req.body.first_name + Math.ceil(Math.random() * 1000)
        ).toLowerCase(),
        referred_by: req.body.referred_by,
        qrcode: qr_code_filename + ".jpg",
        point: "0",
        balance: "0",
        round: "0",
        token: uuid(),
        status: "pending",
        bank_name: req.body.bank_name,
        account_holder_name: req.body.account_holder_name,
        account_number: req.body.account_number,
        receipt: req.files.receipt[0].filename,
        numberOfApprovals: "0",
        hasPayedCommission: "false",
        hasFinishedCurrentRound: "false",
      });

      // Generate QR Code
      QRCode.toFile(
        "public/uploads/qrcode/" + qr_code_filename + ".jpg",
        JSON.stringify({
          userId: createUser.id,
        })
      );

      // // Create Notification
      // await models.Notification.create({
      //   payer_id: createUser.id,
      //   receiver_id: req.body.receiver_id,
      //   status: "pending",
      //   payed_amount: 2000,
      //   round: 1,
      //   receipt: req.files.roundReceipt[0].filename,
      // });

      // Give Point For The Referring User
      const referringUser = await models.User.findOne({
        where: {
          referral_code: req.body.referred_by,
        },
      });

      await models.User.update(
        {
          point: JSON.stringify(parseInt(referringUser.point) + 150),
        },
        {
          where: {
            id: referringUser.id,
          },
        }
      );

      return res.redirect("/user/wait-for-approval");
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  waitForApproval: async function (req, res) {
    try {
      if (req.session.hasAuth == true) {
        return res.redirect("/user");
      }

      return res.render("user/wait-for-approval.ejs");
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  loginFromWeb: async function (req, res) {
    try {
      if (req.session.hasAuth == true) {
        return res.redirect("/user");
      }

      return res.render("user/login.ejs", {
        error: req.flash("error"),
        message: req.flash("message"),
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  loginFromWebPost: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        "Phone Number": Joi.string().required(),
        Password: Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            "Phone Number": req.body.phone,
            Password: req.body.password,
          },
          validationSchema
        );
      } catch (err) {
        req.flash("error", err.message);
        return res.redirect("back");
      }

      const user = await models.User.findOne({
        where: {
          phone: req.body.phone,
        },
      });

      if (!user) {
        req.flash("error", "Wrong Login Credentials!");
        return res.redirect("back");
      }

      const checkPassword = await bcrypt.compare(
        req.body.password,
        user.password
      );

      if (!checkPassword) {
        req.flash("error", "Wrong Login Credentials!");
        return res.redirect("back");
      }

      if (user.status !== "active") {
        req.flash("error", "Wait For Approval!");
        return res.redirect("back");
      }

      req.session.hasAuth = true;
      req.session.userId = user.id;

      return res.redirect("/user");
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  logout: async function (req, res) {
    try {
      req.session.destroy();

      return res.redirect("/user/login");
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  forgotPasswordFromWeb: async function (req, res) {
    try {
      if (req.session.hasAuth == true) {
        return res.redirect("/user");
      }

      return res.render("user/forgot-password.ejs", {
        error: req.flash("error"),
      });
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  forgotPasswordFromWebPost: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        "Phone Number": Joi.string().required(),
        Password: Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            "Phone Number": req.body.phone,
            Password: req.body.password,
          },
          validationSchema
        );
      } catch (err) {
        req.flash("error", err.message);
        return res.redirect("back");
      }

      // Change Password
      await models.User.update(
        {
          password: (await bcrypt.hash(req.body.password, 10)).toString(),
        },
        {
          where: {
            phone: req.body.phone,
          },
        }
      );

      req.flash("message", "Password Changed Successfully! You Can Now Login");
      return res.redirect("/user/login");
    } catch (err) {
      return res.send("Something Went Wrong!");
    }
  },
  /////////////////////////////////////////////////////////////////////
  checkReferralCode: async function (req, res) {
    try {
      const checkReferralCode = await models.User.findOne({
        where: {
          referral_code: req.body.referral_code,
        },
      });

      if (!checkReferralCode) {
        return res.status(400).json({
          message: "Invalid referral code!",
          messageType: "error",
        });
      }

      return res.status(200).json({
        message: "Valid referral code.",
        messageType: "alert",
      });
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  checkPhone: async function (req, res) {
    try {
      const checkPhone = await models.User.findOne({
        where: {
          phone: req.body.phone,
        },
      });

      if (checkPhone) {
        return res.status(400).json({
          messageType: "error",
          message: "This phone belongs to another account.",
        });
      } else {
        return res.status(200).json({
          messageType: "alert",
          message: "Valid Phone.",
        });
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  adminLogin: async function (req, res) {
    try {
      const context = {
        pageTitle: "Login - Addis Meraf",
        error: req.flash("error"),
      };
      return res.render("admin/login.ejs", context);
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  adminLoginPost: async function (req, res) {
    try {
      const validationSchema = Joi.compile({
        Phone: Joi.string().required(),
        Password: Joi.string().required(),
      });

      try {
        Joi.attempt(
          {
            Phone: req.body.phone,
            Password: req.body.password,
          },
          validationSchema
        );
      } catch (err) {
        req.flash("error", err.message);
        return res.redirect("back");
      }

      const checkPhone = await models.User.findOne({
        where: {
          phone: req.body.phone,
        },
      });

      if (!checkPhone) {
        req.flash("error", "Wrong Username or Password!");
        return res.redirect("back");
      }

      if (checkPhone.role != "admin") {
        req.flash("error", "Wrong Username or Password!");
        return res.redirect("back");
      }

      const checkPassword = await bcrypt.compareSync(
        req.body.password,
        checkPhone.password
      );

      if (!checkPassword) {
        req.flash("error", "Wrong Username or Password!");
        return res.redirect("back");
      }

      req.session.hasAuthAdmin = "true";
      req.session.adminUserId = checkPhone.id;

      return res.redirect("/admin");
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  adminLogout: async function (req, res) {
    try {
      req.session.destroy();
      return res.redirect("/admin/login");
    } catch (err) {
      req.flash("error", "Unknown Error Occurred, Please try again!");
      return res.redirect("back");
    }
  },
  registerFromAPI: async function (req, res) {
    try {
      var qr_code_filename = uuid();

      // Create User
      const createUser = await models.User.create({
        first_name: req.body.first_name,
        last_name: req.body.last_name,
        phone: req.body.phone,
        password: (await bcrypt.hash(req.body.password, 10)).toString(),
        avatar: req.files.avatar[0].filename,
        role: "user",
        referral_code: (
          req.body.first_name + Math.ceil(Math.random() * 1000)
        ).toLowerCase(),
        referred_by: req.body.referred_by,
        qrcode: qr_code_filename + ".jpg",
        point: "0",
        balance: "0",
        round: "0",
        token: uuid(),
        status: "pending",
        bank_name: req.body.bank_name,
        account_holder_name: req.body.account_holder_name,
        account_number: req.body.account_number,
        receipt: req.files.receipt[0].filename,
        numberOfApprovals: "0",
        hasPayedCommission: "false",
        hasFinishedCurrentRound: "false",
      });

      // Generate QR Code
      QRCode.toFile(
        "public/uploads/qrcode/" + qr_code_filename + ".jpg",
        JSON.stringify({
          userId: createUser.id,
        })
      );

      // // Create Notification
      // await models.Notification.create({
      //   payer_id: createUser.id,
      //   receiver_id: req.body.receiver_id,
      //   status: "pending",
      //   payed_amount: 2000,
      //   round: 1,
      //   receipt: req.files.roundReceipt[0].filename,
      // });

      // Give Point For The Referring User
      const referringUser = await models.User.findOne({
        where: {
          referral_code: req.body.referred_by,
        },
      });

      await models.User.update(
        {
          point: JSON.stringify(parseInt(referringUser.point) + 150),
        },
        {
          where: {
            id: referringUser.id,
          },
        }
      );

      return res.status(201).json({
        messageType: "alert",
        message:
          "We will review Your request and get back to You as soon as possible!",
      });
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  loginFromAPI: async function (req, res) {
    try {
      const checkUser = await models.User.findOne({
        where: {
          phone: req.body.phone,
        },
      });

      if (!checkUser) {
        return res.status(400).json({
          messageType: "error",
          message: "Wrong phone or password",
        });
      }

      const checkPassword = await bcrypt.compareSync(
        req.body.password,
        checkUser.password
      );

      if (!checkPassword) {
        return res.status(400).json({
          messageType: "error",
          message: "Wrong phone or password",
        });
      }

      if (checkUser.status !== "active") {
        return res.status(400).json({
          messageType: "error",
          message: "Your Account is Not Approved Yet",
        });
      } else {
        return res.status(200).json({
          messageType: "alert",
          message: "Login successful!",
          data: {
            userId: checkUser.id,
            token: checkUser.token,
          },
        });
      }
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  getUserDetails: async function (req, res) {
    try {
      const user = await models.User.findOne({
        where: {
          id: req.body.id,
        },
      });

      return res.status(200).send(user);
    } catch (err) {
      return res.status(500).json({
        messageType: "error",
        message: "Something went wrong",
      });
    }
  },
  resetPasswordFromAPI: async function (req, res) {
    try {
      const updateUser = await models.User.update(
        {
          password: (await bcrypt.hash(req.body.password, 10)).toString(),
        },
        {
          where: {
            phone: req.body.phone,
          },
        }
      );

      if (updateUser) {
        return res.status(200).json({
          messageType: "alert",
          message: "Password Updated Successfully",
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

module.exports = authController;
