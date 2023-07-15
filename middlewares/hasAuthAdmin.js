function hasAuthAdmin(req, res, next) {
  // if (!req.session.hasAuthAdmin || req.session.hasAuthAdmin === "false") {
  //   return res.redirect("/admin/login");
  // }

  req.session.adminUserId = 1;

  next();
}

module.exports = hasAuthAdmin;
