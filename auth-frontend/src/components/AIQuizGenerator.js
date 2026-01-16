import React, { useState } from 'react';
import { quizService } from '../services/quizService';
import './AIQuizGenerator.css';

const AIQuizGenerator = ({ topicId, topicTitle, onQuizGenerated, onClose }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    
    const [formData, setFormData] = useState({
        title: `AI Quiz - ${topicTitle}`,
        difficulty: 'MEDIUM',
        numberOfQuestions: 10,
        timeLimit: 30,
        passingScore: 60
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleGenerate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const email = localStorage.getItem('email');
            const data = {
                topicId: topicId,
                title: formData.title,
                difficulty: formData.difficulty,
                numberOfQuestions: parseInt(formData.numberOfQuestions),
                timeLimit: parseInt(formData.timeLimit),
                passingScore: parseInt(formData.passingScore),
                createdBy: email
            };

            const response = await quizService.generateAIQuiz(data);
            setSuccess(`Quiz generated successfully with ${response.questionsCount} questions!`);
            
            if (onQuizGenerated) {
                onQuizGenerated(response.quiz);
            }

            // Close after 2 seconds
            setTimeout(() => {
                if (onClose) onClose();
            }, 2000);

        } catch (err) {
            console.error('Error generating quiz:', err);
            setError(err.response?.data?.error || 'Failed to generate quiz. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ai-quiz-generator">
            <div className="generator-header">
                <h3>🧠 AI Quiz Generator</h3>
                <p>Generate intelligent quiz questions using Gemini AI</p>
            </div>

            {error && (
                <div className="alert alert-error">
                    <strong>Error:</strong> {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success">
                    <strong>Success!</strong> {success}
                </div>
            )}

            <form onSubmit={handleGenerate} className="generator-form">
                <div className="form-group">
                    <label htmlFor="title">Quiz Title</label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        required
                        placeholder="Enter quiz title"
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="difficulty">Difficulty Level</label>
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
                        <label htmlFor="numberOfQuestions">Number of Questions</label>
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
                        <label htmlFor="timeLimit">Time Limit (minutes)</label>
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
                        <label htmlFor="passingScore">Passing Score (%)</label>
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

                <div className="form-actions">
                    <button 
                        type="button" 
                        onClick={onClose} 
                        className="btn btn-secondary"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Generating with AI...
                            </>
                        ) : (
                            <>
                                <span>🤖</span>
                                Generate Quiz
                            </>
                        )}
                    </button>
                </div>
            </form>

            <div className="generator-info">
                <p><strong>Note:</strong> The AI will generate questions based on the topic's content and materials.</p>
                <p>Questions are created using Google Gemini AI and are automatically saved.</p>
            </div>
        </div>
    );
};

export default AIQuizGenerator;
