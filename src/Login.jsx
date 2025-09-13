import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BookOpen, Contact, LogIn, Upload, CheckCircle2, User, HelpCircle, ChevronRight, Award, Briefcase, Youtube, PlayCircle } from 'lucide-react';

// HR Questions data
const HR_QUESTIONS = [
  {
    question: "You are working on a team project, and one of your teammates is not contributing equally. What would you do?",
    options: [
      "Ignore the issue and complete the work yourself.",
      "Talk to the team member to understand their challenges.",
      "Complain to the manager immediately.",
      "Exclude them from the project discussions."
    ],
    answer: "Talk to the team member to understand their challenges."
  },
  {
    question: "Your manager gives you a task with a tight deadline, but you are already handling multiple tasks. What should you do?",
    options: [
      "Accept the task and try to complete everything, even if the quality suffers.",
      "Discuss your workload with your manager and seek prioritization.",
      "Ignore the new task and focus on the existing ones.",
      "Delegate the work to a colleague without informing the manager."
    ],
    answer: "Discuss your workload with your manager and seek prioritization."
  },
  {
    question: "A colleague takes credit for your work in a team meeting. How should you handle the situation?",
    options: [
      "Publicly confront them in the meeting.",
      "Let it go and move on.",
      "Speak to them privately and address the issue professionally.",
      "Report them to HR immediately."
    ],
    answer: "Speak to them privately and address the issue professionally."
  }
];

// Field options data
const FIELD_OPTIONS = {
  "Software Engineer": ["Backend", "Frontend", "Full Stack", "Mobile", "Cloud"],
  "Data Scientist": ["Data Analytics", "Machine Learning", "Deep Learning", "Business Intelligence", "Natural Language Processing (NLP)"],
  "Editor": ["Video", "Content", "Technical", "News", "Creative"],
  "Animator": ["2D", "3D", "Motion Graphics", "Character", "Visual Effects"],
  "Computer Vision Engineer": ["Object Detection", "Image Processing", "Video Analytics"],
  "Robotics Engineer": ["Industrial", "Research", "AI", "Control Systems"]
};

function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // New state variables from the TSX code
    const [loginData, setLoginData] = useState({ username: '', password: '' });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        try {
            const response = await axios.post('http://localhost:5000/api/auth/login', formData);
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('user', JSON.stringify(response.data.user));
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <nav className="gradient-bg shadow-lg">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <img 
                                src="https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?w=200&fit=crop&auto=format" 
                                alt="Logo" 
                                className="h-10 w-auto rounded-lg shadow-sm"
                            />
                            <span className="ml-3 text-white font-semibold text-lg">Placement Readiness</span>
                        </div>
                        <div className="flex items-center space-x-6">
                            <button 
                                className="text-white hover:text-blue-100 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center"
                            >
                                <BookOpen className="inline-block mr-2 h-4 w-4" />
                                About
                            </button>
                            <button 
                                className="text-white hover:text-blue-100 px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 flex items-center"
                            >
                                <Contact className="inline-block mr-2 h-4 w-4" />
                                Contact
                            </button>
                            <button 
                                className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-50 transition-colors duration-200 flex items-center shadow-sm"
                            >
                                <LogIn className="inline-block mr-2 h-4 w-4" />
                                Login
                            </button>
                        </div>
                    </div>
                </div>
            </nav>
            
            <div className="max-w-md mx-auto py-16 px-4">
                <div className="bg-white shadow-lg rounded-xl overflow-hidden">
                    <div className="gradient-bg p-6 text-white text-center">
                        <h2 className="text-2xl font-bold">Welcome Back</h2>
                        <p className="text-blue-100">Sign in to continue</p>
                    </div>
                    
                    {error && <div className="bg-red-50 p-4 text-red-700">{error}</div>}
                    
                    <form onSubmit={handleSubmit} className="p-8">
                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-semibold mb-2">
                                Email
                            </label>
                            <input
                                type="email"
                                name="email"
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 input-focus"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                            />
                        </div>
                        
                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-semibold mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                name="password"
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 input-focus"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                required
                            />
                        </div>
                        
                        <div className="mb-6 text-right">
                            <Link to="/forgot-password" className="text-blue-600 hover:text-blue-800 text-sm">
                                Forgot password?
                            </Link>
                        </div>
                        
                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white py-2 px-4 rounded-lg hover:from-blue-600 hover:to-blue-800 transition-all duration-200 font-semibold shadow-md"
                        >
                            Sign In
                        </button>
                        
                        <div className="mt-6 text-center text-gray-600">
                            Don't have an account? <Link to="/signup" className="text-blue-600 hover:text-blue-800">Sign up</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Login;