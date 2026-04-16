const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema({
  resumeName: String,
  jobDescription: String,
  score: Number,
  matchedSkills: [String],
  missingSkills: [String],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Match", matchSchema);