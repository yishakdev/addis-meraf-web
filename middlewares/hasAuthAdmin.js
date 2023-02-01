function hasAuthAdmin(req, res, next) {
  if (!req.session.hasAuthAdmin || req.session.hasAuthAdmin === "false") {
    return res.redirect("/admin/login");
  }

  next();
}

module.exports = hasAuthAdmin;
