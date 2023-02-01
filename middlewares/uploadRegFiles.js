const multer = require("multer");

const uploadRegFilesEngine = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname == "avatar") {
      cb(null, "./public/uploads/avatar");
    } else if (
      file.fieldname == "receipt" ||
      file.fieldname == "roundReceipt"
    ) {
      cb(null, "./public/uploads/receipt");
    }
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "--" + file.originalname);
  },
});

const uploadRegFilesFileFilter = function (req, file, cb) {
  if (
    file.mimetype == "image/jpeg" ||
    file.mimetype == "image/png" ||
    file.mimetype == "image/jpg"
  ) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

const uploadRegFiles = multer({
  storage: uploadRegFilesEngine,
  fileFilter: uploadRegFilesFileFilter,
});

module.exports = uploadRegFiles;
