const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const pdf = require("pdf-parse");
const axios = require("axios"); // Add this dependency

// Load environment variables
dotenv.config();

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure file storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

// Configure upload middleware
const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    // Accept only PDFs
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed'));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB size limit
  }
});

// Extract text from PDF file
const extractTextFromPDF = async (filePath) => {
  try {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    return data.text;
  } catch (error) {
    console.error("Error extracting text from PDF:", error);
    throw new Error("Failed to extract text from the PDF");
  } finally {
    // Clean up: delete the file after processing
    try {
      fs.unlinkSync(filePath);
    } catch (err) {
      console.error("Error deleting file:", err);
    }
  }
};

// Generate HR questions based on resume content
const generateHRQuestions = async (resumeText) => {
  try {
    const generationConfig = {
      responseMimeType: "application/json",
    };
    
    // Initialize Gemini model
    const model = genAI.getGenerativeModel(
      { model: "gemini-1.5-flash", generationConfig },
    );

    // Construct prompt for generating HR questions
    const prompt = `
      Based on this resume content: "${resumeText}"
      
      Generate 4 personalized HR interview questions that are relevant to this candidate's background, 
      field of study, and experience level. Each question should:
      
      1. Be specific to their industry/role
      2. Assess soft skills relevant to their position
      3. Include 4 possible answer options with one clearly correct answer
      
      Format your response as a JSON array with objects containing:
      - question: the full HR question text
      - options: array of 4 possible answers
      - answer: the correct answer (must match exactly one item from the options array)
      
      Example format:
      [
        {
          "question": "As a frontend developer, how would you handle conflicting design requirements from different stakeholders?",
          "options": ["Option 1", "Option 2", "Option 3", "Option 4"],
          "answer": "Option 2"
        }
      ]
    `;

    // Generate questions
    const result = await model.generateContent(prompt);
    const questions = JSON.parse(result.response.text());
    
    return questions;
  } catch (error) {
    console.error("Error generating HR questions:", error);
    // Return default questions if generation fails
    return [
      {
        question: "You are working on a team project, and one of your teammates is not contributing equally. What would you do?",
        options: [
          "Ignore the issue and complete the work yourself.",
          "Talk to the team member to understand their challenges.",
          "Complain to the manager immediately.",
          "Exclude them from the project discussions.",
        ],
        answer: "Talk to the team member to understand their challenges.",
      },
      {
        question: "Your manager gives you a task with a tight deadline, but you are already handling multiple tasks. What should you do?",
        options: [
          "Accept the task and try to complete everything, even if the quality suffers.",
          "Discuss your workload with your manager and seek prioritization.",
          "Ignore the new task and focus on the existing ones.",
          "Delegate the work to a colleague without informing the manager.",
        ],
        answer: "Discuss your workload with your manager and seek prioritization.",
      },
      {
        question: "A colleague takes credit for your work in a team meeting. How should you handle the situation?",
        options: [
          "Publicly confront them in the meeting.",
          "Let it go and move on.",
          "Speak to them privately and address the issue professionally.",
          "Report them to HR immediately.",
        ],
        answer: "Speak to them privately and address the issue professionally.",
      },
    ];
  }
};

// Function to generate fallback resume if extraction fails
const generateFallbackResume = (userInfo) => {
  return `RESUME

${userInfo.name}
Email: ${userInfo.name.toLowerCase().replace(/\s/g, ".")}@example.com
Phone: (555) 123-4567

EDUCATION
Bachelor of Science in ${userInfo.field}
Specialization: ${userInfo.subfield}
GPA: ${userInfo.gpa}
University of Technology, 2019-2023

SKILLS
• Programming: JavaScript, Python, Java
• Frameworks: React, Node.js, Express
• Tools: Git, Docker, AWS
• Skills: Problem-solving, Team collaboration, Communication

EXPERIENCE
Junior ${userInfo.field} at TechCorp (2023-Present)
• Developed and maintained applications using ${userInfo.subfield} technologies
• Collaborated with cross-functional teams on product development
• Implemented best practices and optimized application performance

${userInfo.subfield} Intern at InnovateStudios (2022)
• Assisted senior developers with coding and debugging
• Contributed to front-end development using modern frameworks
• Participated in code reviews and agile development process

PROJECTS
Personal Portfolio Website
• Built responsive portfolio website using React.js
• Implemented modern UI/UX principles and animations
• Deployed on AWS with CI/CD pipeline

Data Analysis Tool
• Created data visualization dashboard for analytics
• Used Python and D3.js for data processing and visualization
• Implemented user authentication and data security features`;
};

// Function to fetch YouTube courses based on search query
async function getYouTubeCourses(searchQuery) {
  try {
    const API_KEY = process.env.YOUTUBE_API_KEY;
    if (!API_KEY) {
      throw new Error("YouTube API key is not configured");
    }
    
    const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
      searchQuery
    )}&type=video&maxResults=4&key=${API_KEY}`;
    
    const response = await axios.get(url);
    return response.data.items || [];
  } catch (error) {
    console.error("Error fetching YouTube courses:", error);
    return [];
  }
}

// Function to extract skill keywords from resume text
function extractSkillKeywords(resumeText) {
  // Define common technical skills to look for
  const commonSkills = [
    "JavaScript", "React", "Node.js", "Python", "Java", "C++", "HTML", "CSS",
    "TypeScript", "Angular", "Vue", "MongoDB", "SQL", "AWS", "Azure", "Docker",
    "Kubernetes", "Git", "DevOps", "Machine Learning", "Data Science", "AI",
    "Frontend", "Backend", "Full Stack", "UI/UX", "Testing", "Agile", "Scrum"
  ];
  
  // Extract skills found in resume text
  const foundSkills = commonSkills.filter(skill => 
    resumeText.toLowerCase().includes(skill.toLowerCase())
  );
  
  // Add default skill categories for interview preparation
  const defaultSkills = ["Interview Preparation", "Resume Building", "Soft Skills"];
  
  // Combine found skills with default skills, removing duplicates
  return [...new Set([...foundSkills, ...defaultSkills])].slice(0, 8);
}

// Endpoint to fetch video recommendations
app.get("/api/video-recommendations", async (req, res) => {
  try {
    const { resumeText, field, subfield } = req.query;
    
    if (!resumeText && !field) {
      return res.status(400).json({ 
        message: "Missing resume text or field information" 
      });
    }
    
    // Extract skill keywords from resume or use field/subfield
    const skills = resumeText 
      ? extractSkillKeywords(resumeText) 
      : [field, subfield].filter(Boolean);
    
    // Generate search queries based on skills
    const searchQueries = [
      ...skills.map(skill => `${skill} tutorial`),
      `${field || 'software'} interview tips`,
      "technical interview preparation",
      "resume building tips"
    ].slice(0, 6); // Limit to 6 queries
    
    // Fetch videos for each query
    const videoPromises = searchQueries.map(query => getYouTubeCourses(query));
    const videoResults = await Promise.all(videoPromises);
    
    // Organize videos by category
    const categorizedVideos = {};
    
    
    searchQueries.forEach((query, index) => {
      const category = query.replace(" tutorial", "")
                             .replace(" tips", "")
                             .replace(" preparation", "");
      
      if (videoResults[index] && videoResults[index].length > 0) {
        // Format videos for this category
        const videos = videoResults[index].map(video => {
          // Get the best available thumbnail
          const thumbnail =
            video.snippet.thumbnails.high?.url || 
            video.snippet.thumbnails.medium?.url || 
            video.snippet.thumbnails.default?.url || 
            `https://img.youtube.com/vi/${video.id.videoId}/hqdefault.jpg`; // Fallback direct YouTube thumbnail URL
          console.log(thumbnail);
          return {
            title: video.snippet.title,
            channel: video.snippet.channelTitle,
            description: video.snippet.description,
            thumbnail: thumbnail,
            publishedAt: video.snippet.publishedAt,
            videoId: video.id.videoId,
            url: `https://www.youtube.com/watch?v=${video.id.videoId}`
          };
        });
        
        categorizedVideos[category] = videos;
      }
    });
    
    res.json({
      skills,
      categories: Object.keys(categorizedVideos),
      videos: categorizedVideos
    });
  } catch (error) {
    console.error("Error fetching video recommendations:", error);
    res.status(500).json({ message: "Failed to fetch video recommendations" });
  }
});

// Endpoint to handle PDF file upload
app.post("/api/upload-resume", upload.single("resume"), async (req, res) => {
  try {
    // Check if file exists
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    
    // Get user info from request body
    const userInfo = JSON.parse(req.body.userInfo || '{}');
    
    // Extract text from the uploaded PDF
    let resumeText;
    try {
      resumeText = await extractTextFromPDF(req.file.path);
      
      // Check if extraction resulted in empty text
      if (!resumeText || resumeText.trim().length === 0) {
        console.warn("PDF extraction resulted in empty text, using fallback");
        resumeText = generateFallbackResume(userInfo);
      }
    } catch (error) {
      console.error("PDF extraction failed, using fallback:", error);
      resumeText = generateFallbackResume(userInfo);
    }
    
    // Generate custom HR questions based on the resume
    let hrQuestions;
    try {
      hrQuestions = await generateHRQuestions(resumeText);
    } catch (error) {
      console.error("Failed to generate custom HR questions:", error);
      // Use default questions if generation fails
      hrQuestions = null;
    }
    
    // Return the extracted text and HR questions to the client
    res.json({ 
      resumeText, 
      fileName: req.file.originalname,
      hrQuestions,
      message: "Resume processed successfully" 
    });
  } catch (error) {
    console.error("Error processing resume:", error);
    res.status(500).json({ message: error.message });
  }
});

const GenerateFeedback = async (resume, assessments, questions) => {
  try {
    const generationConfig = {
      responseMimeType: "application/json",
    };
    // Initialize Gemini model
    const model = genAI.getGenerativeModel(
      { model: "gemini-1.5-flash", generationConfig },
    );

    // Construct prompt for resume analysis
    const resumePrompt = `
      Analyze this resume content: "${resume}"
      
      1. Identify the job specialty and field
      2. Evaluate the technical skills mentioned
      3. Assess the experience level
      4. Analyze the educational background
      
      Note: Avoid using * or # 
      Then, provide 4 specific improvement points for this resume.
      Format your response as a JSON object with these fields:
      - jobField: the identified job field
      - jobSpecialty: the specific specialty
      - feedbackPoints: array of 4 specific improvement suggestions
    `;

    // Process resume analysis
    const resumeResult = await model.generateContent(resumePrompt);
    const resumeAnalysis = JSON.parse(resumeResult.response.text());

    // Construct prompt for assessment analysis with context from the questions
    const assessmentPrompt = `
      Analyze these HR assessment responses for a ${resumeAnalysis.jobField} candidate:
      
      Questions and Answers:
      ${questions.map((q, i) => `
        Question: ${q.question}
        Candidate's Answer: ${assessments[i] || "Not answered"}
        Correct Answer: ${q.answer}
      `).join('\n')}
      
      Calculate a score out of 100 based on:
      - Communication skills
      - Problem-solving approach
      - Teamwork abilities
      - Professional attitude
      
      Note: Avoid using * or # 
      Format your response as a JSON object with these fields:
      - overallScore: numerical score out of 100
      - breakdown: object with scores for each category (communication, problemSolving, teamwork, professionalism)
      - strengths: array of 2 identified strengths based on their answers
      - areasToImprove: array of 2 areas that need improvement
    `;

    // Process assessment analysis
    const assessmentResult = await model.generateContent(assessmentPrompt);
    const assessmentAnalysis = JSON.parse(assessmentResult.response.text());

    // Combine both analyses into a single response
    return {
      resumeFeedback: resumeAnalysis,
      assessmentFeedback: assessmentAnalysis,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error("Error generating feedback:", error);
    throw new Error("Failed to generate feedback using AI");
  }
};

// Routes
app.get("/", (req, res) => {
  res.send("API is running");
});

app.post("/api/generate-feedback", async (req, res) => {
  try {
    const { resume, assessments, questions } = req.body;

    if (!resume) {
      return res.status(400).json({ message: "Resume content is required" });
    }

    if (!assessments || !Array.isArray(assessments)) {
      return res
        .status(400)
        .json({ message: "Valid assessment responses are required" });
    }

    // Generate feedback using Gemini
    const generatedFeedback = await GenerateFeedback(resume, assessments, questions || []);
    res.json({ feedback: generatedFeedback });
  } catch (error) {
    console.error("Error in feedback generation endpoint:", error);
    res.status(500).json({ message: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode);
  res.json({
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

// Define PORT
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(
    `Server running in ${
      process.env.NODE_ENV || "development"
    } mode on port ${PORT}`
  );
});
