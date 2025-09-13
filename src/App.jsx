import React, { useState, useRef, useEffect } from "react";
import {
  BookOpen,
  Contact,
  LogIn,
  Upload,
  CheckCircle2,
  User,
  HelpCircle,
  ChevronRight,
  Award,
  Briefcase,
  Youtube,
  PlayCircle,
  AlertCircle,
  FileText,
  Loader2,
} from "lucide-react";

const FIELD_OPTIONS = {
  "Software Engineer": ["Backend", "Frontend", "Full Stack", "Mobile", "Cloud"],
  "Data Scientist": [
    "Data Analytics",
    "Machine Learning",
    "Deep Learning",
    "Business Intelligence",
    "Natural Language Processing (NLP)",
  ],
  Editor: ["Video", "Content", "Technical", "News", "Creative"],
  Animator: ["2D", "3D", "Motion Graphics", "Character", "Visual Effects"],
  "Computer Vision Engineer": [
    "Object Detection",
    "Image Processing",
    "Video Analytics",
  ],
  "Robotics Engineer": ["Industrial", "Research", "AI", "Control Systems"],
};

const RECOMMENDED_VIDEOS = [
  {
    title: "Mastering Technical Interviews",
    channel: "Tech Career Guide",
    thumbnail:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&auto=format",
    duration: "15:24",
    views: "250K",
    category: "Technical",
  },
  {
    title: "HR Interview Tips & Tricks",
    channel: "Career Success",
    thumbnail:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format",
    duration: "12:45",
    views: "180K",
    category: "HR",
  },
  {
    title: "Resume Building Masterclass",
    channel: "Professional Growth",
    thumbnail:
      "https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&auto=format",
    duration: "20:18",
    views: "320K",
    category: "Resume",
  },
  {
    title: "Body Language in Interviews",
    channel: "Interview Skills",
    thumbnail:
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&auto=format",
    duration: "18:30",
    views: "200K",
    category: "Soft Skills",
  },
];

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentPage, setCurrentPage] = useState("about");
  const [currentSection, setCurrentSection] = useState("userInfo");
  const [userInfo, setUserInfo] = useState({
    name: "",
    field: "",
    subfield: "",
    gpa: 0,
  });
  const [hrResponses, setHrResponses] = useState([]);
  const [resumeText, setResumeText] = useState("");
  const [loginData, setLoginData] = useState({ username: "", password: "" });
  const [hrQuestions, setHrQuestions] = useState([
    {
      question:
        "You are working on a team project, and one of your teammates is not contributing equally. What would you do?",
      options: [
        "Ignore the issue and complete the work yourself.",
        "Talk to the team member to understand their challenges.",
        "Complain to the manager immediately.",
        "Exclude them from the project discussions.",
      ],
      answer: "Talk to the team member to understand their challenges.",
    },
    {
      question:
        "Your manager gives you a task with a tight deadline, but you are already handling multiple tasks. What should you do?",
      options: [
        "Accept the task and try to complete everything, even if the quality suffers.",
        "Discuss your workload with your manager and seek prioritization.",
        "Ignore the new task and focus on the existing ones.",
        "Delegate the work to a colleague without informing the manager.",
      ],
      answer: "Discuss your workload with your manager and seek prioritization.",
    },
    {
      question:
        "A colleague takes credit for your work in a team meeting. How should you handle the situation?",
      options: [
        "Publicly confront them in the meeting.",
        "Let it go and move on.",
        "Speak to them privately and address the issue professionally.",
        "Report them to HR immediately.",
      ],
      answer: "Speak to them privately and address the issue professionally.",
    },
  ]);

  const [feedback, setFeedback] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState("");
  const fileInputRef = useRef(null);

  const [videoCategories, setVideoCategories] = useState([]);
  const [videosByCategory, setVideosByCategory] = useState({});
  const [isVideosLoading, setIsVideosLoading] = useState(false);
  const [videoLoadError, setVideoLoadError] = useState(null);

  const handleLogin = (e) => {
    e.preventDefault();
    setIsLoggedIn(true);
    setCurrentPage("dashboard");
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file");
      return;
    }

    setFileName(file.name);
    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("userInfo", JSON.stringify(userInfo));

      const response = await fetch("http://localhost:5000/api/upload-resume", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to process resume");
      }

      const data = await response.json();
      setResumeText(data.resumeText);

      if (data.hrQuestions && data.hrQuestions.length > 0) {
        setHrQuestions(data.hrQuestions);
        setHrResponses([]);
      }
    } catch (error) {
      console.error("Error uploading resume:", error);
      setError(error.message || "Failed to process resume. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const generateFeedback = async () => {
    if (!resumeText || hrResponses.length < hrQuestions.length) {
      setError(
        "Please complete your profile, upload your resume, and answer all HR questions"
      );
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        "http://localhost:5000/api/generate-feedback",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            resume: resumeText,
            assessments: hrResponses,
            questions: hrQuestions,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to generate feedback");
      }

      const data = await response.json();
      setFeedback(data.feedback);
      setCurrentSection("scoring");
    } catch (error) {
      console.error("Error generating feedback:", error);
      setError(
        error.message || "Error connecting to the server. Please try again later."
      );
    } finally {
      setIsLoading(false);
    }
  };

    // Replace your existing fetchPersonalizedVideos function
  
  const fetchPersonalizedVideos = async () => {
    if (!resumeText && (!userInfo.field || !userInfo.subfield)) {
      setVideoLoadError("Please upload your resume or complete your profile first");
      return;
    }
  
    setIsVideosLoading(true);
    setVideoLoadError(null);
  
    try {
      const response = await fetch(
        `http://localhost:5000/api/video-recommendations?${
          resumeText 
            ? `resumeText=${encodeURIComponent(resumeText)}`
            : `field=${encodeURIComponent(userInfo.field)}&subfield=${encodeURIComponent(userInfo.subfield)}`
        }`
      );
  
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to fetch video recommendations");
      }
  
      const data = await response.json();
      
      // Check if we got valid data back
      if (!data.categories || data.categories.length === 0) {
        console.log("No categories returned from API, using defaults");
        setVideoCategories(Object.keys(DEFAULT_VIDEOS_BY_CATEGORY));
        setVideosByCategory(DEFAULT_VIDEOS_BY_CATEGORY);
        return;
      }
      
      // Process videos to ensure they have thumbnails
      const processedVideos = {};
      
      data.categories.forEach(category => {
        if (data.videos[category] && data.videos[category].length > 0) {
          // Add default thumbnail URL if missing
          processedVideos[category] = data.videos[category].map(video => ({
            ...video,
            thumbnail: video.thumbnail || `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`
          }));
        } else if (DEFAULT_VIDEOS_BY_CATEGORY[category]) {
          // If no videos for this category, use defaults if available
          processedVideos[category] = DEFAULT_VIDEOS_BY_CATEGORY[category];
        }
      });
      
      setVideoCategories(data.categories);
      setVideosByCategory(processedVideos);
      
    } catch (error) {
      console.error("Error fetching videos:", error);
      
      // Use default videos instead of showing error
      setVideoCategories(Object.keys(DEFAULT_VIDEOS_BY_CATEGORY));
      setVideosByCategory(DEFAULT_VIDEOS_BY_CATEGORY);
    } finally {
      setIsVideosLoading(false);
    }
  };

  useEffect(() => {
    if (currentSection === "youtube" && videoCategories.length === 0 && !isVideosLoading) {
      fetchPersonalizedVideos();
    }
  }, [currentSection, resumeText]);

    const renderNavigation = () => (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-500 flex items-center justify-center shadow-sm">
                <Award className="h-6 w-6 text-white" />
              </div>
              <span className="ml-3 text-gray-900 font-bold text-lg">
                Placement<span className="text-indigo-600">Ready</span>
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setCurrentPage("about")}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center ${
                currentPage === "about" 
                  ? "text-indigo-600" 
                  : "text-gray-600 hover:text-indigo-600 hover:bg-indigo-50"
              }`}
            >
              <BookOpen className="inline-block mr-2 h-4 w-4" />
              About
            </button>
            <button
              onClick={() => setCurrentPage("contact")}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center ${
                currentPage === "contact" 
                  ? "text-indigo-600" 
                  : "text-gray-600 hover:text-indigo-600 hover:bg-indigo-50"
              }`}
            >
              <Contact className="inline-block mr-2 h-4 w-4" />
              Contact
            </button>
            {!isLoggedIn && (
              <button
                onClick={() => setCurrentPage("login")}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors duration-200 flex items-center shadow-sm"
              >
                <LogIn className="inline-block mr-2 h-4 w-4" />
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );

    const renderSidebar = () => (
    <div className="w-64 bg-white h-screen fixed left-0 top-16 shadow-md border-r border-gray-100 z-40">
      <div className="flex flex-col h-full">
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-sm uppercase font-semibold text-gray-500">Dashboard</h2>
        </div>
        
        <div className="flex-grow overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            <button
              onClick={() => setCurrentSection("userInfo")}
              className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                currentSection === "userInfo" 
                  ? "bg-indigo-50 text-indigo-700" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <User className={`mr-3 h-5 w-5 ${currentSection === "userInfo" ? "text-indigo-600" : "text-gray-500"}`} />
              <span>Profile Information</span>
              {currentSection === "userInfo" && (
                <ChevronRight className="ml-auto h-4 w-4 text-indigo-600" />
              )}
            </button>
            
            <button
              onClick={() => setCurrentSection("resume")}
              className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                currentSection === "resume" 
                  ? "bg-indigo-50 text-indigo-700" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Upload className={`mr-3 h-5 w-5 ${currentSection === "resume" ? "text-indigo-600" : "text-gray-500"}`} />
              <span>Resume Upload</span>
              {currentSection === "resume" && (
                <ChevronRight className="ml-auto h-4 w-4 text-indigo-600" />
              )}
            </button>
            
            <button
              onClick={() => setCurrentSection("hrQuestions")}
              className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                currentSection === "hrQuestions" 
                  ? "bg-indigo-50 text-indigo-700" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <HelpCircle className={`mr-3 h-5 w-5 ${currentSection === "hrQuestions" ? "text-indigo-600" : "text-gray-500"}`} />
              <span>HR Assessment</span>
              {currentSection === "hrQuestions" && (
                <ChevronRight className="ml-auto h-4 w-4 text-indigo-600" />
              )}
            </button>
            
            <button
              onClick={() => setCurrentSection("scoring")}
              className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                currentSection === "scoring" 
                  ? "bg-indigo-50 text-indigo-700" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Award className={`mr-3 h-5 w-5 ${currentSection === "scoring" ? "text-indigo-600" : "text-gray-500"}`} />
              <span>Final Assessment</span>
              {currentSection === "scoring" && (
                <ChevronRight className="ml-auto h-4 w-4 text-indigo-600" />
              )}
            </button>
            
            <button
              onClick={() => setCurrentSection("youtube")}
              className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors duration-200 ${
                currentSection === "youtube" 
                  ? "bg-indigo-50 text-indigo-700" 
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Youtube className={`mr-3 h-5 w-5 ${currentSection === "youtube" ? "text-indigo-600" : "text-gray-500"}`} />
              <span>Learning Resources</span>
              {currentSection === "youtube" && (
                <ChevronRight className="ml-auto h-4 w-4 text-indigo-600" />
              )}
            </button>
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => {
              setIsLoggedIn(false);
              setCurrentPage("about");
            }}
            className="w-full flex items-center px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
          >
            <LogIn className="mr-3 h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );

    const renderYoutubeSection = () => (
    <div className="bg-white shadow-lg rounded-xl overflow-hidden">
      <div className="bg-gradient-to-r from-indigo-600 to-blue-500 p-8 text-white">
        <h2 className="text-2xl font-bold">Personalized Learning Resources</h2>
        <p className="text-blue-100 mt-2">
          Curated content to enhance your skills and career prospects
        </p>
      </div>
      
      <div className="p-8">
        {!isVideosLoading && videoCategories.length > 0 && (
          <div className="flex justify-end mb-6">
            <button
              onClick={() => {
                setVideoCategories([]);
                setVideosByCategory({});
                fetchPersonalizedVideos();
              }}
              className="flex items-center text-indigo-600 hover:text-indigo-800 text-sm font-medium bg-indigo-50 px-4 py-2 rounded-lg transition-colors duration-200"
            >
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                className="h-4 w-4 mr-2" 
                fill="none" 
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
                />
              </svg>
              Refresh Videos
            </button>
          </div>
        )}
        
        {isVideosLoading ? (
          <div className="flex flex-col items-center py-16">
            <div className="w-16 h-16 relative">
              <div className="absolute top-0 right-0 bottom-0 left-0 rounded-full border-4 border-indigo-100 opacity-25"></div>
              <div className="absolute top-0 right-0 bottom-0 left-0 rounded-full border-4 border-l-indigo-600 animate-spin"></div>
            </div>
            <p className="mt-6 text-gray-700 font-medium">Finding the best learning resources for you...</p>
          </div>
        ) : videoLoadError ? (
          <div className="text-center py-16 bg-gray-50 rounded-xl">
            <div className="flex flex-col items-center">
              <AlertCircle className="h-12 w-12 text-amber-500 mb-4" />
              <p className="text-gray-700 mb-4 font-medium">{videoLoadError}</p>
              <button
                onClick={fetchPersonalizedVideos}
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-colors duration-200"
              >
                Try Again
              </button>
            </div>
          </div>
        ) : videoCategories.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-xl">
            <div className="flex flex-col items-center">
              <AlertCircle className="h-12 w-12 text-amber-500 mb-4" />
              <p className="text-gray-700 mb-4 font-medium">
                No personalized videos found. Please upload your resume or complete your profile.
              </p>
              <button
                onClick={() => setCurrentSection("resume")}
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-colors duration-200"
              >
                Go to Resume Upload
              </button>
            </div>
          </div>
        ) : (
          <>
            {videoCategories.map((category) => (
              <div key={category} className="mb-12">
                <div className="flex items-center mb-6">
                  <div className="h-10 w-1 bg-indigo-600 rounded-full mr-3"></div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {category} Resources
                  </h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">                  
                  {videosByCategory[category]?.map((video, index) => (
                    <div
                      key={index}
                      className="group bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100"
                    >
                      <div className="relative aspect-video bg-gray-100 overflow-hidden">
                        <img
                          src={video.thumbnail || `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`}
                          alt={video.title}
                          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            console.log(`Error loading thumbnail: ${e.target.src}`);
                            if (!e.target.src.includes('i.ytimg.com')) {
                              e.target.src = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
                            } else if (!e.target.src.includes('img.youtube.com')) {
                              e.target.src = `https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`;
                            } else {
                              e.target.src = "https://via.placeholder.com/480x360.png?text=Video";
                            }
                          }}
                        />
                        <div className="absolute inset-0  bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-300 flex items-center justify-center">
                          <a href={video.url} target="_blank" rel="noopener noreferrer" className="relative z-10">
                            <div className="w-14 h-14 rounded-full bg-white text-indigo-600 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-lg">
                              <PlayCircle className="h-8 w-8" />
                            </div>
                          </a>
                        </div>
                        <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded">
                          YouTube
                        </div>
                      </div>
                      <div className="p-5">
                        <a 
                          href={video.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="block"
                        >
                          <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-indigo-600 transition-colors duration-200">
                            {video.title}
                          </h3>
                        </a>
                        <p className="text-sm text-gray-600 mb-3">
                          {video.channel}
                        </p>
                        <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                          {video.description}
                        </p>
                        <div className="flex justify-between items-center">
                          <a 
                            href={video.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-indigo-600 text-sm font-medium flex items-center hover:text-indigo-800 transition-colors duration-200"
                          >
                            Watch Now
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </a>
                          <span className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded-full">{category}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            <div className="mt-10 bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Your Learning Roadmap
              </h3>
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                      1
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="font-bold text-gray-900 text-lg">
                      Master Core Technical Skills
                    </h4>
                    <p className="text-gray-600 mt-1">
                      Build a strong foundation in your core domain expertise and keep up with industry trends.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="bg-white text-xs px-2 py-1 rounded-full text-gray-600 shadow-sm">Programming</span>
                      <span className="bg-white text-xs px-2 py-1 rounded-full text-gray-600 shadow-sm">Architecture</span>
                      <span className="bg-white text-xs px-2 py-1 rounded-full text-gray-600 shadow-sm">Best Practices</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
                      2
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="font-bold text-gray-900 text-lg">
                      Prepare for Technical Interviews
                    </h4>
                    <p className="text-gray-600 mt-1">
                      Practice solving coding problems, system design, and role-specific interview questions.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="bg-white text-xs px-2 py-1 rounded-full text-gray-600 shadow-sm">Data Structures</span>
                      <span className="bg-white text-xs px-2 py-1 rounded-full text-gray-600 shadow-sm">Algorithms</span>
                      <span className="bg-white text-xs px-2 py-1 rounded-full text-gray-600 shadow-sm">System Design</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold">
                      3
                    </div>
                  </div>
                  <div className="ml-4">
                    <h4 className="font-bold text-gray-900 text-lg">
                      Develop Soft Skills & Professional Presence
                    </h4>
                    <p className="text-gray-600 mt-1">
                      Enhance communication, collaboration, and leadership abilities to stand out professionally.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="bg-white text-xs px-2 py-1 rounded-full text-gray-600 shadow-sm">Communication</span>
                      <span className="bg-white text-xs px-2 py-1 rounded-full text-gray-600 shadow-sm">Leadership</span>
                      <span className="bg-white text-xs px-2 py-1 rounded-full text-gray-600 shadow-sm">Networking</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  const renderContent = () => {
    if (!isLoggedIn) {
      switch (currentPage) {
          case "about":
          return (
            <div className="max-w-6xl mx-auto py-16 px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight mb-6">
                  Elevate Your <span className="text-indigo-600">Career Readiness</span>
                </h1>
                <p className="max-w-2xl mx-auto text-xl text-gray-500">
                  Our AI-powered platform analyzes your profile, provides personalized feedback,
                  and prepares you for successful job interviews.
                </p>
                <div className="mt-10">
                  <button 
                    onClick={() => setCurrentPage("login")}
                    className="px-8 py-3 rounded-xl bg-indigo-600 text-white font-medium shadow-lg hover:bg-indigo-700 transition-colors duration-200 transform hover:scale-105"
                  >
                    Get Started Now
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-y-8 sm:grid-cols-2 sm:gap-12 lg:grid-cols-3">
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transition-all duration-200 hover:shadow-xl">
                  <div className="bg-indigo-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                    <Briefcase className="h-7 w-7 text-indigo-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Career Assessment
                  </h3>
                  <p className="text-gray-600">
                    Evaluate your skills and readiness with our comprehensive assessment tools tailored to your industry and role.
                  </p>
                </div>
                
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transition-all duration-200 hover:shadow-xl">
                  <div className="bg-green-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                    <HelpCircle className="h-7 w-7 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    HR Interview Prep
                  </h3>
                  <p className="text-gray-600">
                    Practice with AI-generated questions that simulate real interview scenarios specific to your field.
                  </p>
                </div>
                
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 transition-all duration-200 hover:shadow-xl">
                  <div className="bg-purple-100 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
                    <Award className="h-7 w-7 text-purple-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    Personalized Feedback
                  </h3>
                  <p className="text-gray-600">
                    Receive detailed insights and recommendations to improve your resume, interview skills, and professional development.
                  </p>
                </div>
              </div>
              
              <div className="mt-20 bg-indigo-50 rounded-2xl p-8 sm:p-10">
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
                  <p className="mt-4 text-gray-600">Four simple steps to prepare you for career success</p>
                </div>
                
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-600 text-white font-bold text-lg mb-4">1</div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Create Profile</h3>
                    <p className="text-gray-600 text-sm">Tell us about your background and career goals</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-600 text-white font-bold text-lg mb-4">2</div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Resume</h3>
                    <p className="text-gray-600 text-sm">Our AI analyzes your skills and experience</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-600 text-white font-bold text-lg mb-4">3</div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Take Assessment</h3>
                    <p className="text-gray-600 text-sm">Complete tailored HR assessment questions</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-600 text-white font-bold text-lg mb-4">4</div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Get Feedback</h3>
                    <p className="text-gray-600 text-sm">Receive personalized recommendations</p>
                  </div>
                </div>
              </div>
            </div>
          );
          case "contact":
          return (
            <div className="max-w-4xl mx-auto py-16 px-4">
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className="gradient-bg p-8 text-white">
                  <h1 className="text-3xl font-bold mb-2">Contact Us</h1>
                  <p className="text-blue-100">
                    We're here to help you succeed
                  </p>
                </div>
                <div className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-gray-50 p-6 rounded-lg">
                      <h3 className="text-lg font-semibold mb-4 text-gray-900">
                        Support
                      </h3>
                      <p className="text-gray-700 mb-2">
                        Email: support@example.com
                      </p>
                      <p className="text-gray-700">Phone: 123-456-7890</p>
                    </div>
                    <div className="bg-gray-50 p-6 rounded-lg">
                      <h3 className="text-lg font-semibold mb-4 text-gray-900">
                        Business Hours
                      </h3>
                      <p className="text-gray-700 mb-2">
                        Monday - Friday: 9:00 AM - 6:00 PM
                      </p>
                      <p className="text-gray-700">Weekend: Closed</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
          case "login":
          return (
            <div className="max-w-md mx-auto py-16 px-4">
              <div className="bg-white shadow-xl rounded-xl overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-600 to-blue-500 p-8 text-white text-center">
                  <h2 className="text-2xl font-bold">Welcome Back</h2>
                  <p className="text-blue-100 mt-2">Sign in to continue your career journey</p>
                </div>
                <form onSubmit={handleLogin} className="p-8">
                  <div className="mb-6">
                    <label className="block text-gray-700 text-sm font-semibold mb-2">
                      Username
                    </label>
                    <div className="relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2.5 sm:text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        value={loginData.username}
                        onChange={(e) =>
                          setLoginData({ ...loginData, username: e.target.value })
                        }
                        placeholder="Enter your username"
                      />
                    </div>
                  </div>
                  <div className="mb-6">
                    <div className="flex items-center justify-between">
                      <label className="block text-gray-700 text-sm font-semibold mb-2">
                        Password
                      </label>
                      <a href="#" className="text-xs text-indigo-600 hover:text-indigo-800">
                        Forgot password?
                      </a>
                    </div>
                    <div className="relative rounded-md shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <input
                        type="password"
                        className="block w-full pl-10 pr-3 py-2.5 sm:text-sm border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        value={loginData.password}
                        onChange={(e) =>
                          setLoginData({ ...loginData, password: e.target.value })
                        }
                        placeholder="Enter your password"
                      />
                    </div>
                  </div>
                  
                  <div className="flex items-center mb-6">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                      Remember me
                    </label>
                  </div>
                  
                  <button 
                    type="submit" 
                    className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Sign In
                  </button>
                  
                  <div className="mt-6 text-center">
                    <p className="text-sm text-gray-600">
                      Don't have an account? 
                      <a href="#" className="ml-1 text-indigo-600 hover:text-indigo-800 font-medium">
                        Sign up now
                      </a>
                    </p>
                  </div>
                </form>
              </div>
            </div>
          );
          default:
          return null;
      }
    }

    return (
      <div className="ml-64 p-8">
        {currentSection === "userInfo" && (
          <div className="bg-white shadow-lg rounded-xl overflow-hidden">
            <div className="gradient-bg p-6 text-white">
              <h2 className="text-2xl font-bold">Profile Information</h2>
              <p className="text-blue-100">Tell us about yourself</p>
            </div>
            <div className="p-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 input-focus"
                    value={userInfo.name}
                    onChange={(e) =>
                      setUserInfo({ ...userInfo, name: e.target.value })
                    }
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    Field of Study
                  </label>
                  <select
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 input-focus"
                    value={userInfo.field}
                    onChange={(e) =>
                      setUserInfo({
                        ...userInfo,
                        field: e.target.value,
                        subfield: "",
                      })
                    }
                    required
                  >
                    <option value="">Select your field</option>
                    {Object.keys(FIELD_OPTIONS).map((field) => (
                      <option key={field} value={field}>
                        {field}
                      </option>
                    ))}
                  </select>
                </div>
                {userInfo.field && (
                  <div>
                    <label className="block text-gray-700 text-sm font-semibold mb-2">
                      Specialization
                    </label>
                    <select
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 input-focus"
                      value={userInfo.subfield}
                      onChange={(e) =>
                        setUserInfo({ ...userInfo, subfield: e.target.value })
                      }
                      required
                    >
                      <option value="">Select your specialization</option>
                      {FIELD_OPTIONS[userInfo.field] &&
                        FIELD_OPTIONS[userInfo.field].map((subfield) => (
                          <option key={subfield} value={subfield}>
                            {subfield}
                          </option>
                        ))}
                    </select>
                  </div>
                )}
                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    GPA (0-4.0)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="4"
                    step="0.1"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 input-focus"
                    value={userInfo.gpa}
                    onChange={(e) =>
                      setUserInfo({
                        ...userInfo,
                        gpa: parseFloat(e.target.value) || 0,
                      })
                    }
                    placeholder="Enter your GPA"
                    required
                  />
                </div>
                <button
                  onClick={() => {
                    if (!userInfo.name || !userInfo.field || !userInfo.subfield) {
                      setError("Please complete all required fields");
                      return;
                    }
                    setError(null);
                    setCurrentSection("resume");
                  }}
                  className="btn-primary w-full"
                >
                  Continue to Resume Upload
                </button>

                {error && (
                  <div className="bg-red-50 p-4 rounded-lg">
                    <p className="text-red-700 flex items-center">
                      <AlertCircle className="h-5 w-5 mr-2" />
                      {error}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
                {currentSection === "resume" && (
          <div className="bg-white shadow-lg rounded-xl overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-blue-500 p-8 text-white">
              <h2 className="text-2xl font-bold">Resume Upload</h2>
              <p className="text-blue-100 mt-2">
                Our AI will analyze your resume and provide personalized feedback
              </p>
            </div>
            <div className="p-8">
              <div className="space-y-6">
                <div
                  className="border-2 border-dashed border-gray-300 rounded-xl p-10 text-center hover:border-indigo-500 transition-colors duration-200 cursor-pointer bg-gray-50"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {isLoading ? (
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 relative">
                        <div className="absolute top-0 right-0 bottom-0 left-0 rounded-full border-4 border-indigo-100 opacity-25"></div>
                        <div className="absolute top-0 right-0 bottom-0 left-0 rounded-full border-4 border-l-indigo-600 animate-spin"></div>
                      </div>
                      <p className="mt-6 text-gray-700 font-medium">Processing your resume...</p>
                    </div>
                  ) : (
                    <div className="py-4">
                      {fileName ? (
                        <div className="flex flex-col items-center">
                          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                            <FileText className="h-8 w-8 text-indigo-600" />
                          </div>
                          <p className="text-lg font-medium text-gray-900">
                            {fileName}
                          </p>
                          <p className="mt-2 text-sm text-green-600 flex items-center">
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            {resumeText ? "Resume content extracted successfully" : "File uploaded successfully"}
                          </p>
                          <button 
                            className="mt-4 text-indigo-600 text-sm hover:text-indigo-800 font-medium"
                            onClick={(e) => {
                              e.stopPropagation();
                              fileInputRef.current?.click();
                            }}
                          >
                            Replace file
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Upload className="h-8 w-8 text-indigo-600" />
                          </div>
                          <p className="text-lg font-medium text-gray-900">
                            Drag and drop your resume here
                          </p>
                          <p className="mt-2 text-sm text-gray-500">
                            or click to select a file (PDF format only)
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            We'll extract and analyze your resume content
                          </p>
                        </>
                      )}
                    </div>
                  )}
        
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </div>
        
                {resumeText && (
                  <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-200">
                    <div className="bg-indigo-50 px-5 py-3 border-b border-gray-200">
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold text-gray-700 flex items-center">
                          <FileText className="h-5 w-5 mr-2 text-indigo-600" />
                          Extracted Resume Content
                        </h3>
                        <span className="text-xs text-gray-500">
                          {resumeText.length} characters extracted
                        </span>
                      </div>
                    </div>
                    <div className="max-h-48 overflow-y-auto p-5 bg-white text-sm text-gray-700 whitespace-pre-line">
                      {resumeText}
                    </div>
                  </div>
                )}
        
                {error && (
                  <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                    <p className="text-red-700 flex items-center">
                      <AlertCircle className="h-5 w-5 mr-2 text-red-500" />
                      {error}
                    </p>
                  </div>
                )}
        
                <button
                  onClick={() => setCurrentSection("hrQuestions")}
                  className="w-full flex items-center justify-center py-3 px-4 bg-indigo-600 text-white rounded-xl shadow-md hover:bg-indigo-700 transition-colors duration-200 font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={isLoading || !resumeText}
                >
                  {resumeText ? (
                    <>
                      Continue to HR Assessment
                      <ChevronRight className="ml-2 h-5 w-5" />
                    </>
                  ) : (
                    "Upload Resume to Continue"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
                {currentSection === "hrQuestions" && (
          <div className="bg-white shadow-lg rounded-xl overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-blue-500 p-8 text-white">
              <h2 className="text-2xl font-bold">Personalized HR Assessment</h2>
              <p className="text-blue-100 mt-2">
                Answer these questions to simulate an actual interview experience
              </p>
            </div>
            <div className="p-8">
              {hrQuestions.length > 0 ? (
                <div className="space-y-8">
                  <div className="flex justify-between items-center mb-4">
                    <p className="text-sm text-gray-600 font-medium">
                      Answer all {hrQuestions.length} questions to continue
                    </p>
                    <p className="text-sm font-medium">
                      <span className="text-indigo-600">{hrResponses.filter(Boolean).length}</span>
                      <span className="text-gray-600">/{hrQuestions.length} answered</span>
                    </p>
                  </div>
                  
                  {hrQuestions.map((q, index) => (
                    <div 
                      key={index} 
                      className={`rounded-xl overflow-hidden shadow-md border transition-all duration-200 ${
                        hrResponses[index] 
                          ? 'border-green-200 bg-green-50' 
                          : 'border-gray-200 bg-gray-50 hover:border-indigo-200'
                      }`}
                    >
                      <div className="p-6">
                        <div className="flex items-start">
                          <div className="bg-indigo-100 text-indigo-700 text-lg font-bold rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">
                            {index + 1}
                          </div>
                          <div className="ml-4 flex-1">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                              {q.question}
                            </h3>
                            <div className="space-y-3">
                              {q.options.map((option, optIndex) => (
                                <div 
                                  key={optIndex} 
                                  className={`flex items-center p-3 rounded-lg transition-colors duration-200 ${
                                    hrResponses[index] === option
                                      ? 'bg-white shadow-sm border border-green-200'
                                      : 'hover:bg-white'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    id={`q${index}-${optIndex}`}
                                    name={`question-${index}`}
                                    value={option}
                                    checked={hrResponses[index] === option}
                                    onChange={(e) => {
                                      const newResponses = [...hrResponses];
                                      newResponses[index] = e.target.value;
                                      setHrResponses(newResponses);
                                    }}
                                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                                  />
                                  <label
                                    htmlFor={`q${index}-${optIndex}`}
                                    className="ml-3 text-gray-700 text-sm cursor-pointer flex-1"
                                  >
                                    {option}
                                  </label>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                      {hrResponses[index] && (
                        <div className="bg-green-100 px-6 py-3 flex items-center">
                          <CheckCircle2 className="h-5 w-5 text-green-600 mr-2" />
                          <span className="text-sm text-green-800">Answer recorded</span>
                        </div>
                      )}
                    </div>
                  ))}
        
                  {error && (
                    <div className="bg-red-50 p-4 rounded-xl border border-red-100">
                      <p className="text-red-700 flex items-center">
                        <AlertCircle className="h-5 w-5 mr-2 text-red-500" />
                        {error}
                      </p>
                    </div>
                  )}
        
                  <button
                    onClick={generateFeedback}
                    className="w-full flex items-center justify-center py-3 px-4 bg-indigo-600 text-white rounded-xl shadow-md hover:bg-indigo-700 transition-colors duration-200 font-medium disabled:opacity-60 disabled:cursor-not-allowed"
                    disabled={isLoading || hrResponses.length < hrQuestions.length}
                  >
                    {isLoading ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Analyzing your responses...
                      </span>
                    ) : (
                      <>
                        Generate AI Feedback
                        <Award className="ml-2 h-5 w-5" />
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="text-center py-16 bg-gray-50 rounded-xl">
                  <div className="flex flex-col items-center">
                    <AlertCircle className="h-12 w-12 text-amber-500 mb-4" />
                    <p className="text-gray-700 mb-4 font-medium">
                      Please upload your resume first to generate personalized HR questions.
                    </p>
                    <button
                      onClick={() => setCurrentSection("resume")}
                      className="px-5 py-2 bg-indigo-600 text-white rounded-lg shadow-md hover:bg-indigo-700 transition-colors duration-200"
                    >
                      Go to Resume Upload
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {currentSection === "scoring" && (
          <div className="bg-white shadow-lg rounded-xl overflow-hidden">
            <div className="gradient-bg p-6 text-white">
              <h2 className="text-2xl font-bold">AI Assessment Results</h2>
              <p className="text-blue-100">
                Your personalized placement readiness feedback
              </p>
            </div>

            {!feedback ? (
              <div className="p-8 text-center">
                {isLoading ? (
                  <div className="flex flex-col items-center">
                    <Loader2 className="h-12 w-12 text-blue-500 animate-spin mb-4" />
                    <p className="text-gray-700">
                      Analyzing your profile and responses...
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <AlertCircle className="h-12 w-12 text-amber-500 mb-4" />
                    <p className="text-gray-700">
                      No feedback generated yet. Please complete all steps and
                      generate feedback.
                    </p>
                    <button
                      onClick={() => setCurrentSection("hrQuestions")}
                      className="mt-4 btn-primary"
                    >
                      Go to HR Assessment
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-8">
                <div className="space-y-8">
                  <div className="bg-blue-50 p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold text-blue-900">
                        HR Assessment Score
                      </h3>
                      <span className="text-4xl font-bold text-blue-600">
                        {feedback.assessmentFeedback?.overallScore || "N/A"}
                      </span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${feedback.assessmentFeedback?.overallScore || 0}%`,
                        }}
                      ></div>
                    </div>

                    {feedback.assessmentFeedback?.breakdown && (
                      <div className="mt-6 grid grid-cols-2 gap-4">
                        {Object.entries(
                          feedback.assessmentFeedback.breakdown
                        ).map(([skill, score]) => (
                          <div
                            key={skill}
                            className="bg-white p-3 rounded-lg shadow-sm"
                          >
                            <div className="flex justify-between items-center mb-1">
                              <span className="text-sm font-medium text-gray-700 capitalize">
                                {skill.replace(/([A-Z])/g, " $1").trim()}
                              </span>
                              <span className="text-sm font-bold text-blue-600">
                                {score}/100
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                              <div
                                className="bg-blue-600 h-1.5 rounded-full"
                                style={{ width: `${score}%` }}
                              ></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-purple-50 p-6 rounded-xl">
                    <h3 className="text-xl font-semibold text-purple-900 mb-4">
                      Resume Analysis
                    </h3>
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-4 mb-4">
                        <div className="bg-white px-4 py-3 rounded-lg shadow-sm">
                          <p className="text-sm text-gray-500">Field</p>
                          <p className="font-medium text-purple-800">
                            {feedback.resumeFeedback?.jobField || "Not specified"}
                          </p>
                        </div>
                        <div className="bg-white px-4 py-3 rounded-lg shadow-sm">
                          <p className="text-sm text-gray-500">Specialty</p>
                          <p className="font-medium text-purple-800">
                            {feedback.resumeFeedback?.jobSpecialty ||
                              "Not specified"}
                          </p>
                        </div>
                      </div>

                      <h4 className="font-semibold text-purple-800">
                        Improvement Suggestions:
                      </h4>
                      <ul className="space-y-3">
                        {feedback.resumeFeedback?.feedbackPoints?.map(
                          (point, index) => (
                            <li
                              key={index}
                              className="flex items-start"
                            >
                              <CheckCircle2 className="h-5 w-5 text-purple-600 mr-3 mt-0.5" />
                              <span className="text-purple-800">{point}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-green-50 p-6 rounded-xl">
                      <h3 className="text-lg font-semibold text-green-900 mb-4">
                        Your Strengths
                      </h3>
                      <ul className="space-y-3">
                        {feedback.assessmentFeedback?.strengths?.map(
                          (strength, index) => (
                            <li
                              key={index}
                              className="flex items-start"
                            >
                              <CheckCircle2 className="h-5 w-5 text-green-600 mr-3 mt-0.5" />
                              <span className="text-green-800">{strength}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>

                    <div className="bg-amber-50 p-6 rounded-xl">
                      <h3 className="text-lg font-semibold text-amber-900 mb-4">
                        Areas to Improve
                      </h3>
                      <ul className="space-y-3">
                        {feedback.assessmentFeedback?.areasToImprove?.map(
                          (area, index) => (
                            <li
                              key={index}
                              className="flex items-start"
                            >
                              <CheckCircle2 className="h-5 w-5 text-amber-600 mr-3 mt-0.5" />
                              <span className="text-amber-800">{area}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-6 rounded-xl">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Next Steps
                    </h3>
                    <div className="flex flex-col gap-3">
                      <button
                        onClick={() => setCurrentSection("youtube")}
                        className="btn-secondary flex items-center justify-center"
                      >
                        <Youtube className="h-5 w-5 mr-2" />
                        View Learning Resources
                      </button>
                      <button
                        onClick={() => window.print()}
                        className="text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors duration-200 flex items-center justify-center"
                      >
                        <FileText className="h-5 w-5 mr-2" />
                        Download Feedback Report
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {currentSection === "youtube" && renderYoutubeSection()}
      </div>
    );
  };

    return (
    <div className={`min-h-screen bg-gray-50 ${isLoggedIn ? 'pb-8' : ''}`}>
      {renderNavigation()}
      
      <div className={`${isLoggedIn ? 'pt-6' : ''} transition-all duration-300`}>
        {isLoggedIn ? (
          <div className="flex">
            {renderSidebar()}
            <div className="ml-64 w-full pr-6 pl-8 max-w-7xl">
              {renderContent()}
            </div>
          </div>
        ) : (
          renderContent()
        )}
      </div>
      
      {!isLoggedIn && (
        <footer className="bg-gray-900 text-white py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-4">Placement Ready</h3>
                <p className="text-gray-400 text-sm">
                  Your AI career assistant for interview preparation and professional development.
                </p>
              </div>
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">Features</h4>
                <ul className="space-y-2 text-gray-400 text-sm">
                  <li>Resume Analysis</li>
                  <li>HR Interview Preparation</li>
                  <li>Personalized Feedback</li>
                  <li>Learning Resources</li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">Company</h4>
                <ul className="space-y-2 text-gray-400 text-sm">
                  <li>About Us</li>
                  <li>Careers</li>
                  <li>Privacy Policy</li>
                  <li>Terms of Service</li>
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider mb-4">Connect</h4>
                <ul className="space-y-2 text-gray-400 text-sm">
                  <li>Email: contact@placementready.com</li>
                  <li>Twitter: @placementready</li>
                  <li>LinkedIn: PlacementReady</li>
                </ul>
              </div>
            </div>
            <div className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} Placement Ready. All rights reserved.
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

export default App;
