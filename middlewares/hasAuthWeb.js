const hasAuthWeb = function (req, res, next) {
  if (!req.session.hasAuth || req.session.hasAuth == false) {
    return res.redirect("/user/login");
  }

  next();
};

module.exports = hasAuthWeb;
