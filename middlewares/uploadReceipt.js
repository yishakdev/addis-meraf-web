const multer = require("multer");

const uploadReceiptEngine = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/uploads/receipt");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "--" + file.originalname);
  },
});

const uploadReceiptFileFilter = function (req, file, cb) {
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

const uploadReceipt = multer({
  storage: uploadReceiptEngine,
  fileFilter: uploadReceiptFileFilter,
});

module.exports = uploadReceipt;
