const multer = require("multer");

const upload = multer({
  storage: multer.memoryStorage(), // keep the file in RAM, we only pass it on
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    const err = new Error("Only image files are allowed");
    err.status = 400;
    cb(err);
  },
});

module.exports = { upload };
