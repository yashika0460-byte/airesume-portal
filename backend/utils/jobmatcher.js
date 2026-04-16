const { GoogleGenerativeAI } = require("@google/generative-ai");
const extractSkills = require("./skillExtractor");

async function matchJobDescription(jobText, resumeSkills) {
  const apiKey = process.env.GEMINI_API_KEY;
  const useGemini = apiKey && !apiKey.includes("YOUR_REAL_GOOGLE_GEMINI_API_KEY") && !apiKey.includes("your_actual_api_key_here");

  try {
    if (!useGemini) {
      throw new Error("Gemini API key is missing or invalid");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `
      You are an expert HR applicant tracker.
      Compute the match between a Job Description and a Candidate's skills.
      Job Description: "${jobText}"
      Candidate Skills: ${JSON.stringify(resumeSkills)}

      Return ONLY a JSON object (no markdown, no backticks) with:
      {
        "matchScore": <number 0-100 indicating fit>,
        "matchedSkills": [<skills present in both res and job>],
        "missingSkills": [<critical skills in job missing in res>]
      }
    `;

    const result = await model.generateContent(prompt);
    let outputText = result.response.text();
    outputText = outputText.replace(/```json/g, "").replace(/```/g, "").trim();

    const data = JSON.parse(outputText);

    return {
      matchScore: data.matchScore || 0,
      matchedSkills: data.matchedSkills || [],
      missingSkills: data.missingSkills || []
    };
  } catch (error) {
    console.error("Gemini Job Match Error:", error);
    // Fallback to simple matching
    const jobSkills = extractSkills(jobText);
    const matchedSkills = resumeSkills.filter(skill => jobSkills.includes(skill));
    const missingSkills = jobSkills.filter(skill => !resumeSkills.includes(skill));
    const matchScore = jobSkills.length > 0 ? Math.round((matchedSkills.length / jobSkills.length) * 100) : 0;
    return {
      matchScore,
      matchedSkills,
      missingSkills
    };
  }
}

module.exports = matchJobDescription;