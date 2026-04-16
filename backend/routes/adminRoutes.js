const express = require("express");
const router = express.Router();
const { verifyToken, verifyAdmin } = require("../middleware/auth");

const adminController = require("../controllers/adminController");

// get all resumes
router.get("/resumes", verifyToken, verifyAdmin, adminController.getAllResumes);
// get match history
router.get("/history", verifyToken, verifyAdmin, adminController.getMatchHistory);
// job matching route
router.post("/match", verifyToken, verifyAdmin, adminController.matchResumeToJob);
// delete history route
router.delete("/history/:id", verifyToken, verifyAdmin, adminController.deleteMatch);

module.exports = router;