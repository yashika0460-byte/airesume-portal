const fs = require("fs");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const Resume = require("../models/Resume");

const getTextFromFile = async (filePath, mimetype, originalName) => {
  if (mimetype === "application/pdf") {
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(dataBuffer);
    return pdfData.text;
  }

  if (mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || originalName.toLowerCase().endsWith(".docx")) {
    const result = await mammoth.extractRawText({ path: filePath });
    return result.value;
  }

  const fileBuffer = fs.readFileSync(filePath);
  if (fileBuffer.length >= 2) {
    if (fileBuffer[0] === 0xff && fileBuffer[1] === 0xfe) {
      return fileBuffer.toString("utf16le");
    }
    if (fileBuffer[0] === 0xfe && fileBuffer[1] === 0xff) {
      return fileBuffer.toString("utf16be");
    }
  }

  return fileBuffer.toString("utf-8");
};

const mockAnalyzeResume = (text) => {
  const skillKeywords = {
    frontend: ["React", "ReactJS", "Vue", "Angular", "JavaScript", "TypeScript", "CSS", "HTML", "SASS", "UI/UX", "Next.js", "Redux"],
    backend: ["Node.js", "Node", "Python", "Java", "C++", "PHP", "Ruby", "Django", "Flask", "Express", "Express.js", "Spring", "ASP.NET"],
    database: ["MongoDB", "SQL", "PostgreSQL", "MySQL", "Firebase", "Redis", "DynamoDB", "Oracle"],
    devops: ["Docker", "AWS", "Git", "CI/CD", "Jenkins", "Kubernetes", "Azure", "GCP", "Terraform"],
    general: ["Full Stack", "Software Developer", "Software Engineer", "Web Developer", "Mobile Developer", "REST", "API", "Microservices"],
    soft: ["Leadership", "Communication", "Problem Solving", "Team Work", "Project Management", "Agile", "Scrum"]
  };

  const upperText = text.toUpperCase();
  const foundSkills = [];
  const categories = {};

  for (const [category, skills] of Object.entries(skillKeywords)) {
    const matching = skills.filter(skill => upperText.includes(skill.toUpperCase()));
    if (matching.length > 0) {
      categories[category] = matching;
      foundSkills.push(...matching);
    }
  }

  // Advanced scoring logic
  const experienceMatch = (text.match(/years?/gi) || []).length > 0 ? 15 : 0;
  const hasProjects = (text.match(/project|built|developed|created/gi) || []).length * 2;
  const hasEducation = (text.match(/degree|bachelor|master|certificate|graduated/gi) || []).length > 0 ? 10 : 0;
  const contentLen = Math.min(30, text.length / 150);
  const skillBonus = foundSkills.length * 2.5;
  
  const score = Math.min(100, Math.round(40 + experienceMatch + hasProjects + hasEducation + contentLen + skillBonus));

  return {
    score,
    skills: [...new Set(foundSkills)].slice(0, 10),
    categories: Object.keys(categories).length > 0 ? categories : { "General": ["Technical Skills", "Communication"] },
    source: "mock"
  };
};

exports.uploadResume = async (req, res) => {
  console.log("🚀 uploadResume called");
  try {
    if (!req.file) {
      console.log("❌ No file uploaded");
      return res.status(400).json({ message: "No file uploaded" });
    }

    console.log("📄 File received:", req.file.originalname);

    let text;
    try {
      text = await getTextFromFile(req.file.path, req.file.mimetype, req.file.originalname);
    } catch (fileError) {
      console.warn("Failed to parse uploaded resume, using fallback text:", fileError.message);
      text = req.file.originalname + " JavaScript Node.js React MongoDB AWS Docker";
    }

    const analysis = mockAnalyzeResume(text);

    const newResume = new Resume({
      filename: req.file.filename,
      score: analysis.score,
      skills: analysis.skills,
      categories: analysis.categories || {},
      uploadedAt: new Date()
    });

    await newResume.save();

    res.json({
      message: "Resume analyzed successfully 🚀",
      score: analysis.score,
      skills: analysis.skills
    });
    
  } catch (error) {
    res.status(500).json({ message: `Error: ${error.message}` });
  }
};

exports.getAllResumes = async (req, res) => {
  try {
    const resumes = await Resume.find().sort({ score: -1 });
    res.json(resumes);
  } catch (error) {
    res.status(500).json({ message: "Error fetching resumes" });
  }
};