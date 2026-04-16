const mongoose = require("mongoose");

const resumeSchema = new mongoose.Schema({
  filename: String,
  score: {
    type: Number,
    default: 0
  },
  skills: {
    type: [String],
    default: []
  },
  categories: {
    type: Object,
    default: {}
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Resume = mongoose.model("Resume", resumeSchema);

module.exports = Resume;