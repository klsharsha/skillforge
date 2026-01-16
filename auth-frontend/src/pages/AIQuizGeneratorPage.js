import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseService } from '../services/courseService';
import { quizService } from '../services/quizService';
import './AIQuizGeneratorPage.css';

const AIQuizGeneratorPage = () => {
    const navigate = useNavigate();
    const role = localStorage.getItem('role');
    const email = localStorage.getItem('email');

    const [courses, setCourses] = useState([]);
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        courseId: '',
        topicId: '',
        title: '',
        difficulty: 'MEDIUM',
        numberOfQuestions: 10,
        timeLimit: 30,
        passingScore: 60
    });

    useEffect(() => {
        loadCourses();
    }, []);

    const loadCourses = async () => {
        setLoading(true);
        try {
            const data = await courseService.getAllCourses();
            setCourses(data);
        } catch (err) {
            console.error('Error loading courses:', err);
            setError('Failed to load courses');
        } finally {
            setLoading(false);
        }
    };

    const handleCourseChange = async (e) => {
        const courseId = e.target.value;
        setFormData(prev => ({
            ...prev,
            courseId,
            topicId: '',
            title: ''
        }));
        setTopics([]);

        if (courseId) {
            try {
                const course = courses.find(c => c.id === parseInt(courseId));
                if (course && course.topics) {
                    setTopics(course.topics);
                }
            } catch (err) {
                console.error('Error loading topics:', err);
                setError('Failed to load topics');
            }
        }
    };

    const handleTopicChange = (e) => {
        const topicId = e.target.value;
        const topic = topics.find(t => t.id === parseInt(topicId));
        
        setFormData(prev => ({
            ...prev,
            topicId,
            title: topic ? `AI Quiz - ${topic.title}` : ''
        }));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        
        if (!formData.courseId || !formData.topicId || !formData.title) {
            setError('Please fill in all required fields');
            return;
        }

        setGenerating(true);
        setError('');
        setSuccess('');

        try {
            const data = {
                topicId: parseInt(formData.topicId),
                title: formData.title,
                difficulty: formData.difficulty,
                numberOfQuestions: parseInt(formData.numberOfQuestions),
                timeLimit: parseInt(formData.timeLimit),
                passingScore: parseInt(formData.passingScore),
                createdBy: email
            };

            const response = await quizService.generateAIQuiz(data);
            setSuccess(`Quiz "${response.quiz.title}" generated successfully with ${response.questionsCount} questions!`);
            
            // Reset form
            setFormData({
                courseId: '',
                topicId: '',
                title: '',
                difficulty: 'MEDIUM',
                numberOfQuestions: 10,
                timeLimit: 30,
                passingScore: 60
            });
            setTopics([]);

            // Redirect to quiz manager after 3 seconds
            setTimeout(() => {
                navigate(`/instructor-dashboard/quiz-manager/${formData.courseId}`);
            }, 3000);

        } catch (err) {
            console.error('Error generating quiz:', err);
            const errorMsg = err.response?.data?.error || 'Failed to generate quiz';
            const details = err.response?.data?.details;
            setError(details ? `${errorMsg}\n\nDetails: ${details.substring(0, 200)}...` : errorMsg);
        } finally {
            setGenerating(false);
        }
    };

    if (role !== 'INSTRUCTOR' && role !== 'ADMIN') {
        return (
            <div className="access-denied">
                <h2>Access Denied</h2>
                <p>You do not have permission to access this page.</p>
                <button onClick={() => navigate('/student-dashboard')} className="btn btn-primary">
                    Go to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="ai-quiz-generator-page">
            <div className="page-header">
                <button onClick={() => navigate(-1)} className="btn-back">
                    ← Back
                </button>
                <div>
                    <h1>🧠 AI Quiz Generator</h1>
                    <p>Create intelligent quiz questions using Google Gemini AI</p>
                </div>
            </div>

            <div className="generator-container">
                {error && (
                    <div className="alert alert-error">
                        <strong>Error:</strong>
                        <pre>{error}</pre>
                    </div>
                )}

                {success && (
                    <div className="alert alert-success">
                        <strong>Success!</strong> {success}
                    </div>
                )}

                <form onSubmit={handleGenerate} className="generator-form">
                    <div className="form-section">
                        <h3>Select Course and Topic</h3>
                        
                        <div className="form-group">
                            <label htmlFor="courseId">
                                Course <span className="required">*</span>
                            </label>
                            <select
                                id="courseId"
                                name="courseId"
                                value={formData.courseId}
                                onChange={handleCourseChange}
                                required
                                disabled={loading}
                            >
                                <option value="">-- Select a Course --</option>
                                {courses.map(course => (
                                    <option key={course.id} value={course.id}>
                                        {course.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="topicId">
                                Topic <span className="required">*</span>
                            </label>
                            <select
                                id="topicId"
                                name="topicId"
                                value={formData.topicId}
                                onChange={handleTopicChange}
                                required
                                disabled={!formData.courseId || topics.length === 0}
                            >
                                <option value="">-- Select a Topic --</option>
                                {topics.map(topic => (
                                    <option key={topic.id} value={topic.id}>
                                        {topic.title}
                                    </option>
                                ))}
                            </select>
                            {formData.courseId && topics.length === 0 && (
                                <small className="form-hint">No topics available for this course</small>
                            )}
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Quiz Configuration</h3>

                        <div className="form-group">
                            <label htmlFor="title">
                                Quiz Title <span className="required">*</span>
                            </label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                placeholder="e.g., AI Quiz - Java Fundamentals"
                                disabled={!formData.topicId}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="difficulty">
                                    Difficulty Level <span className="required">*</span>
                                </label>
                                <select
                                    id="difficulty"
                                    name="difficulty"
                                    value={formData.difficulty}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="EASY">Easy</option>
                                    <option value="MEDIUM">Medium</option>
                                    <option value="HARD">Hard</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="numberOfQuestions">
                                    Number of Questions <span className="required">*</span>
                                </label>
                                <input
                                    type="number"
                                    id="numberOfQuestions"
                                    name="numberOfQuestions"
                                    value={formData.numberOfQuestions}
                                    onChange={handleChange}
                                    min="5"
                                    max="30"
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="timeLimit">
                                    Time Limit (minutes) <span className="required">*</span>
                                </label>
                                <input
                                    type="number"
                                    id="timeLimit"
                                    name="timeLimit"
                                    value={formData.timeLimit}
                                    onChange={handleChange}
                                    min="10"
                                    max="180"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="passingScore">
                                    Passing Score (%) <span className="required">*</span>
                                </label>
                                <input
                                    type="number"
                                    id="passingScore"
                                    name="passingScore"
                                    value={formData.passingScore}
                                    onChange={handleChange}
                                    min="0"
                                    max="100"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="btn btn-secondary"
                            disabled={generating}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={generating || !formData.courseId || !formData.topicId || !formData.title}
                        >
                            {generating ? (
                                <>
                                    <span className="spinner"></span>
                                    Generating with Gemini AI...
                                </>
                            ) : (
                                <>
                                    <span>🤖</span>
                                    Generate AI Quiz
                                </>
                            )}
                        </button>
                    </div>
                </form>

                <div className="info-section">
                    <h4>📋 How it works</h4>
                    <ul>
                        <li>Select a course and topic from the dropdowns above</li>
                        <li>Configure your quiz preferences (title, difficulty, number of questions)</li>
                        <li>Click "Generate AI Quiz" to create questions using Gemini AI</li>
                        <li>The AI analyzes the topic content and materials to create relevant questions</li>
                        <li>Generated quizzes are automatically saved and ready for students</li>
                    </ul>
                    
                    <h4>💡 Tips</h4>
                    <ul>
                        <li>Ensure topics have materials uploaded for better question quality</li>
                        <li>Use descriptive quiz titles to help students identify the content</li>
                        <li>Start with 10-15 questions for optimal quiz length</li>
                        <li>Review generated questions in Quiz Manager before publishing</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default AIQuizGeneratorPage;
