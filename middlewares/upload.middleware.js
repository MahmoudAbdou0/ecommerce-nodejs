const multer = require("multer");
const path = require("path");

const fileFilter = (req, file, cb) => {
  const allowedExt = [".jpg", ".png", ".jpeg", ".webp"];
  const allowedTypes = ["image/jpg", "image/jpeg", "image/png", "image/webp"];

  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExt.includes(ext) || !allowedTypes.includes(file.mimetype)) {
    return cb(new Error("Only valid images allowed"), false);
  }

  cb(null, true);
};

// mainType ['img/jpeg', 'img/png']

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const MB = 1024 * 1024;

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * MB },
});

module.exports = { upload };
