const Resume = require("../models/Resume");
const Match = require("../models/match");
const matchJobDescription = require("../utils/jobmatcher");

exports.getAllResumes = async (req, res) => {
  console.log("Admin getAllResumes called");
  try {
    const resumes = await Resume.find().sort({ score: -1 });
    console.log("Found resumes:", resumes.length);
    const totalCount = resumes.length;
    const avgScore = totalCount > 0 ? Math.round(resumes.reduce((a, b) => a + (b.score || 0), 0) / totalCount) : 0;
    const topScorer = resumes[0] || {};
    
    const allSkills = {};
    resumes.forEach(r => {
      if (r.skills && Array.isArray(r.skills)) {
        r.skills.forEach(s => {
          allSkills[s] = (allSkills[s] || 0) + 1;
        });
      }
    });
    
    const topSkills = Object.entries(allSkills)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([skill, count]) => ({ skill, count }));
    
    res.json({
      total: totalCount,
      avgScore,
      topScorer,
      topSkills,
      resumes
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching resumes" });
  }
};

exports.matchResumeToJob = async (req, res) => {
  try {
    const { jobDescription, resumeId } = req.body;

    if (!jobDescription || !resumeId) {
      return res.status(400).json({ message: "Resume ID and job description are required" });
    }

    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return res.status(404).json({ message: "Resume not found" });
    }

    const result = await matchJobDescription(jobDescription, resume.skills);

    const newMatch = new Match({
      resumeName: resume.filename,
      jobDescription: jobDescription,
      score: result.matchScore,
      matchedSkills: result.matchedSkills,
      missingSkills: result.missingSkills
    });

    await newMatch.save();

    res.json({ message: "Resume matched to job successfully", match: newMatch });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Matching error" });
  }
};

exports.getMatchHistory = async (req, res) => {
  try {
    const matches = await Match.find().sort({ createdAt: -1 });
    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: "Error fetching match history" });
  }
};

exports.deleteMatch = async (req, res) => {
  try {
    await Match.findByIdAndDelete(req.params.id);
    res.json({ message: "Match deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting match" });
  }
};