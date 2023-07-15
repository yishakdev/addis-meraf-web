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

// var multer = require("multer");
// var FTPStorage = require("multer-ftp");
// var FTP = require("ftp");

// const uploadAdFileFilter = function (req, file, cb) {
//   if (file.mimetype == "image/jpeg" || file.mimetype == "image/png") {
//     cb(null, true);
//   } else {
//     cb(null, false);
//   }
// };

// var uploadAd = multer({
//   storage: new FTPStorage({
//     basepath: "/",
//     ftp: {
//       host: "addismeraf.com",
//       secure: false,
//       user: "addis",
//       password: "addis@12345",
//     },
//     connection: new FTP(),
//     destination: function (req, file, options, callback) {
//       callback(null, Date.now() + "--" + file.originalname);
//     },
//   }),
//   fileFilter: uploadAdFileFilter,
// });

// module.exports = uploadAd;
