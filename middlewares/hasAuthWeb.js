const hasAuthWeb = function (req, res, next) {
  // if (!req.session.hasAuth || req.session.hasAuth == false) {
  //   return res.redirect("/user/login");
  // }

  req.session.userId = 1035;

  next();
};

module.exports = hasAuthWeb;
