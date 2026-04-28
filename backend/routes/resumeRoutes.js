const express = require("express");
const router = express.Router();
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { verifyToken } = require("../middleware/auth");

const { uploadResume, getAllResumes } = require("../controllers/resumeController");

const uploadDirectory = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDirectory);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    console.log("📥 Multer received file:", file.originalname, file.mimetype);
    cb(null, true);
  }
});

router.post("/upload", verifyToken, (req, res, next) => {
  console.log("🔗 Upload route hit");
  next();
}, upload.single("resume"), (req, res, next) => {
  console.log("✅ File attached to request:", !!req.file);
  if (req.file) {
    console.log("   Filename:", req.file.filename);
    console.log("   Size:", req.file.size);
  }
  next();
}, uploadResume);

router.get("/all", verifyToken, getAllResumes);

module.exports = router;
