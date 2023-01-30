const multer = require("multer");

const uploadAdEngine = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/uploads/ad");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "--" + file.originalname);
  },
});

const uploadAdFileFilter = function (req, file, cb) {
  if (file.mimetype == "image/jpeg" || file.mimetype == "image/png") {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

const uploadAd = multer({
  storage: uploadAdEngine,
  fileFilter: uploadAdFileFilter,
});

module.exports = uploadAd;
