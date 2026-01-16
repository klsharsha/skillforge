import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import './QuizComponent.css';

function QuizComponent({ quizId, topicId, onComplete, defaultCategory = 'ALL' }) {
    const [quiz, setQuiz] = useState(null);
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [result, setResult] = useState(null);
    const [timeRemaining, setTimeRemaining] = useState(null);
    const [category, setCategory] = useState(defaultCategory);
    const [showMeta, setShowMeta] = useState(true);
    const [showQuestions, setShowQuestions] = useState(true);
    const email = localStorage.getItem('email');
    const navigate = useNavigate();

    useEffect(() => {
        fetchQuiz();
    }, [quizId]);

    useEffect(() => {
        if (quiz && quiz.timeLimit && !submitted) {
            setTimeRemaining(quiz.timeLimit * 60);
            const timer = setInterval(() => {
                setTimeRemaining(prev => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        handleSubmit();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [quiz, submitted]);

    async function fetchQuiz() {
        try {
            const res = await api.get(`/quizzes/${quizId}`);
            setQuiz(res.data);
        } catch (err) {
            console.error('Error fetching quiz:', err);
        }
    }

    function handleAnswerChange(questionId, answer) {
        setAnswers(prev => ({ ...prev, [questionId]: answer }));
    }

    const filteredQuestions = quiz
        ? quiz.questions.filter(q => category === 'ALL' || (q.categories || []).some(c => c.toUpperCase() === category))
        : [];

    useEffect(() => {
        setAnswers({});
    }, [category]);

    async function handleSubmit(e) {
        if (e) e.preventDefault();

        if (!quiz?.questions?.length) {
            alert('Quiz has no questions to submit.');
            return;
        }

        const visibleQuestions = filteredQuestions;
        const visibleIds = visibleQuestions.map(q => q.id);
        const filteredAnswers = Object.fromEntries(
            Object.entries(answers).filter(([qid]) => visibleIds.includes(Number(qid)))
        );

        if (visibleIds.length === 0) {
            alert('No questions available for this category.');
            return;
        }

        try {
            const res = await api.post(
                `/quizzes/${quizId}/submit?email=${email}${category && category !== 'ALL' ? `&category=${category}` : ''}`,
                filteredAnswers
            );
            setResult(res.data);
            setSubmitted(true);

            if (topicId && res.data?.isPassed) {
                const timeSpent = res.data?.timeTakenMinutes ?? 0;
                try {
                    const progressRes = await api.post(`/progress/topic/${topicId}?email=${email}&completion=100&timeSpent=${timeSpent}`);
                    console.log('Progress updated:', progressRes.data);
                } catch (progressErr) {
                    console.error('Progress update failed:', progressErr.response?.data || progressErr.message);
                    // Still allow submit even if progress fails
                }
            }

            // Stash last result for reference (backend will have the data)
            try {
                console.log('Quiz submitted with result:', res.data);
                // No need to store in sessionStorage, backend has all the data
            } catch (err) {
                console.error('Error logging quiz result:', err);
            }

            console.log('Calling onComplete with response:', res.data);
            if (onComplete) onComplete(res.data);
        } catch (err) {
            console.error('Error submitting quiz:', err);
            const message = err?.response?.data || 'Failed to submit quiz';
            alert(typeof message === 'string' ? message : 'Failed to submit quiz');
        }
    }

    function formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }

    function getScoreColor(score) {
        if (score >= 80) return '#28a745';
        if (score >= 60) return '#ffc107';
        return '#dc3545';
    }

    if (!quiz) return <div>Loading quiz...</div>;

    const visibleQuestions = filteredQuestions;
    const noQuestions = visibleQuestions.length === 0;

    if (submitted && result) {
        // Check if quiz requires manual evaluation
        const pendingEvaluation = result.manualEvaluationStatus === 'PENDING';
        
        if (pendingEvaluation) {
            return (
                <div style={{ 
                    maxWidth: '800px', 
                    margin: '0 auto', 
                    padding: '30px',
                    backgroundColor: '#f8f9fa',
                    borderRadius: '12px'
                }}>
                    <div style={{ 
                        textAlign: 'center', 
                        padding: '40px',
                        backgroundColor: 'white',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        border: '3px solid #ffc107'
                    }}>
                        <div style={{ fontSize: '64px', marginBottom: '20px' }}>⏳</div>
                        <h2 style={{ color: '#856404', marginBottom: '15px' }}>
                            Quiz Submitted Successfully
                        </h2>
                        <div style={{ 
                            backgroundColor: '#fff3cd', 
                            border: '1px solid #ffc107',
                            borderRadius: '8px',
                            padding: '20px',
                            marginBottom: '20px'
                        }}>
                            <h3 style={{ color: '#856404', marginTop: 0, marginBottom: '10px' }}>
                                ⚠️ Pending Instructor Evaluation
                            </h3>
                            <p style={{ fontSize: '16px', color: '#856404', margin: 0, lineHeight: '1.6' }}>
                                This quiz contains short answer questions that require manual evaluation by your instructor.
                                Your score and results will be available once the instructor completes the evaluation.
                            </p>
                        </div>
                        
                        <div style={{ 
                            display: 'grid', 
                            gridTemplateColumns: '1fr 1fr', 
                            gap: '20px',
                            marginBottom: '30px'
                        }}>
                            <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                                <div style={{ fontSize: '14px', color: '#666' }}>Questions Answered</div>
                                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#333' }}>
                                    {result.totalQuestions}
                                </div>
                            </div>
                            <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                                <div style={{ fontSize: '14px', color: '#666' }}>Time Taken</div>
                                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#333' }}>
                                    {result.timeTakenMinutes} min
                                </div>
                            </div>
                        </div>

                        <p style={{ color: '#666', marginBottom: '20px', fontSize: '15px' }}>
                            ℹ️ You will be notified once your quiz has been evaluated. Check back later for your results.
                        </p>

                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                            <button
                                onClick={() => navigate('/dashboard')}
                                style={{
                                    padding: '12px 30px',
                                    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                                }}
                            >
                                🏠 Dashboard
                            </button>
                            <button
                                onClick={() => navigate('/courses')}
                                style={{
                                    padding: '12px 30px',
                                    background: 'linear-gradient(135deg, #10b981, #059669)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                                }}
                            >
                                📚 My Courses
                            </button>
                            <button
                                onClick={() => window.history.back()}
                                style={{
                                    padding: '12px 30px',
                                    backgroundColor: '#6c757d',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '16px',
                                    fontWeight: 'bold',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
                                }}
                            >
                                ← Back
                            </button>
                        </div>
                    </div>
                </div>
            );
        }
        
        // Normal quiz result display (no manual evaluation needed)
        return (
            <div style={{ 
                maxWidth: '800px', 
                margin: '0 auto', 
                padding: '30px',
                backgroundColor: '#f8f9fa',
                borderRadius: '12px'
            }}>
                <div style={{ 
                    textAlign: 'center', 
                    padding: '40px',
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                }}>
                    <h2 style={{ 
                        color: getScoreColor(result.score),
                        fontSize: '48px',
                        margin: '0 0 10px 0'
                    }}>
                        {result.score}%
                    </h2>
                    <h3 style={{ margin: '0 0 20px 0', color: '#333' }}>
                        {result.isPassed ? '✅ Passed!' : '❌ Failed'}
                    </h3>
                    <p style={{ fontSize: '18px', color: '#666', marginBottom: '30px' }}>
                        You got {result.correctAnswers} out of {result.totalQuestions} questions correct
                    </p>
                    
                    <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '1fr 1fr', 
                        gap: '20px',
                        marginBottom: '30px'
                    }}>
                        <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '14px', color: '#666' }}>Time Taken</div>
                            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#333' }}>
                                {result.timeTakenMinutes} min
                            </div>
                        </div>
                        <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                            <div style={{ fontSize: '14px', color: '#666' }}>Passing Score</div>
                            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#333' }}>
                                {quiz.passingScore}%
                            </div>
                        </div>
                    </div>

                    {!result.isPassed && (
                        <p style={{ color: '#dc3545', marginBottom: '20px' }}>
                            Keep practicing! You need {quiz.passingScore}% to pass.
                        </p>
                    )}

                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
                        <button
                            onClick={() => navigate('/dashboard')}
                            style={{
                                padding: '12px 30px',
                                background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                transition: 'transform 0.2s'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            🏠 Dashboard
                        </button>
                        <button
                            onClick={() => navigate('/courses')}
                            style={{
                                padding: '12px 30px',
                                background: 'linear-gradient(135deg, #10b981, #059669)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                transition: 'transform 0.2s'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            📚 My Courses
                        </button>
                        <button
                            onClick={() => window.location.reload()}
                            style={{
                                padding: '12px 30px',
                                background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                fontSize: '16px',
                                fontWeight: 'bold',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                transition: 'transform 0.2s'
                            }}
                            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                        >
                            🔄 Retake Quiz
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="quiz-container">
            <div className="quiz-header">
                <h2>{quiz.title}</h2>
                <p style={{ margin: '8px 0 0 0', fontSize: '16px', opacity: 0.95 }}>{quiz.description}</p>
            </div>

            <div className="quiz-controls">
                <div className="category-selector">
                    <label className="category-label">📂 Category:</label>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value.toUpperCase())}
                        className="category-select"
                    >
                        <option value="ALL">All Questions</option>
                        <option value="EASY">🟢 Easy</option>
                        <option value="MEDIUM">🟡 Medium</option>
                        <option value="HARD">🔴 Hard</option>
                    </select>
                </div>
                
                {timeRemaining !== null && (
                    <div className={`timer ${timeRemaining < 60 ? 'timer-warning' : ''}`}>
                        <span>⏱️</span>
                        <span>{formatTime(timeRemaining)}</span>
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => setShowMeta(!showMeta)}
                    className="toggle-btn"
                >
                    {showMeta ? '🔼 Hide Info' : '🔽 Show Info'}
                </button>
            </div>

            {showMeta && (
                <div className="quiz-meta">
                    <div className="meta-card">
                        <div className="meta-icon">📊</div>
                        <div>
                            <div className="meta-label">Difficulty</div>
                            <div className="meta-value">{quiz.difficultyLevel}</div>
                        </div>
                    </div>
                    <div className="meta-card">
                        <div className="meta-icon">✅</div>
                        <div>
                            <div className="meta-label">Passing Score</div>
                            <div className="meta-value">{quiz.passingScore}%</div>
                        </div>
                    </div>
                    <div className="meta-card">
                        <div className="meta-icon">📝</div>
                        <div>
                            <div className="meta-label">Total Questions</div>
                            <div className="meta-value">{quiz.questions.length}</div>
                        </div>
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit}>
                {noQuestions && (
                    <div className="alert-warning">
                        ⚠️ No questions available for this category. Please select a different category.
                    </div>
                )}
                
                <div className="questions-header">
                    <h3 className="questions-title">
                        <span className="questions-icon">📋</span>
                        Questions ({visibleQuestions.length})
                    </h3>
                    <button
                        type="button"
                        onClick={() => setShowQuestions(!showQuestions)}
                        className="toggle-btn"
                    >
                        {showQuestions ? '🔼 Collapse All' : '🔽 Expand All'}
                    </button>
                </div>

                {showQuestions && visibleQuestions.map((question, index) => (
                    <div key={question.id} className="question-card">
                        <div className="question-header">
                            <div className="question-number">{index + 1}</div>
                            <h4 className="question-text">
                                {question.questionText}
                            </h4>
                        </div>

                        <div className="answer-options">
                            {question.questionType === 'MULTIPLE_CHOICE' && (
                                <>
                                    {question.options.map((option, optIndex) => (
                                        <label 
                                            key={optIndex} 
                                            className={`answer-option ${answers[question.id] === option ? 'selected' : ''}`}
                                        >
                                            <input
                                                type="radio"
                                                name={`question-${question.id}`}
                                                value={option}
                                                checked={answers[question.id] === option}
                                                onChange={() => handleAnswerChange(question.id, option)}
                                                className="answer-radio"
                                            />
                                            <span className="option-text">{option}</span>
                                        </label>
                                    ))}
                                </>
                            )}

                            {question.questionType === 'TRUE_FALSE' && (
                                <>
                                    {['True', 'False'].map(option => (
                                        <label 
                                            key={option} 
                                            className={`answer-option ${answers[question.id] === option ? 'selected' : ''}`}
                                        >
                                            <input
                                                type="radio"
                                                name={`question-${question.id}`}
                                                value={option}
                                                checked={answers[question.id] === option}
                                                onChange={() => handleAnswerChange(question.id, option)}
                                                className="answer-radio"
                                            />
                                            <span className="option-text">
                                                {option === 'True' ? '✓ True' : '✗ False'}
                                            </span>
                                        </label>
                                    ))}
                                </>
                            )}

                            {question.questionType === 'SHORT_ANSWER' && (
                                <div className="short-answer-wrapper">
                                    <textarea
                                        value={answers[question.id] || ''}
                                        onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                                        placeholder="✍️ Type your answer here..."
                                        className="short-answer-input"
                                        rows={4}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                <div className="quiz-actions">
                    <button
                        type="submit"
                        disabled={noQuestions}
                        className={`quiz-btn quiz-btn-primary ${noQuestions ? 'disabled' : ''}`}
                    >
                        <span className="btn-icon">✓</span>
                        Submit Quiz
                    </button>
                    <button
                        type="button"
                        onClick={() => window.history.back()}
                        className="quiz-btn quiz-btn-secondary"
                    >
                        <span className="btn-icon">←</span>
                        Back to Course
                    </button>
                </div>
            </form>
        </div>
    );
}

export default QuizComponent;
