import React, { useState, useEffect } from 'react';
import { progressService, quizService } from '../services/quizService';
import './ProgressTracker.css';

const ProgressTracker = ({ email }) => {
    const [progress, setProgress] = useState([]);
    const [quizAttempts, setQuizAttempts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalTopics: 0,
        completedTopics: 0,
        totalQuizzes: 0,
        passedQuizzes: 0,
        averageScore: 0
    });

    useEffect(() => {
        fetchProgressData();
    }, [email]);

    const fetchProgressData = async () => {
        try {
            setLoading(true);
            
            // Fetch student progress
            const progressData = await progressService.getStudentProgress(email);
            setProgress(progressData);

            // Fetch quiz attempts
            const attemptsData = await quizService.getStudentAttempts(email);
            setQuizAttempts(attemptsData);

            // Calculate statistics
            const completedCount = progressData.filter(p => p.completed).length;
            const passedQuizzes = attemptsData.filter(a => a.isPassed).length;
            const avgScore = attemptsData.length > 0
                ? attemptsData.reduce((sum, a) => sum + a.score, 0) / attemptsData.length
                : 0;

            setStats({
                totalTopics: progressData.length,
                completedTopics: completedCount,
                totalQuizzes: attemptsData.length,
                passedQuizzes: passedQuizzes,
                averageScore: Math.round(avgScore)
            });

        } catch (err) {
            console.error('Error fetching progress:', err);
        } finally {
            setLoading(false);
        }
    };

    const getProgressPercentage = () => {
        if (stats.totalTopics === 0) return 0;
        return Math.round((stats.completedTopics / stats.totalTopics) * 100);
    };

    const getScoreColor = (score) => {
        if (score >= 80) return '#27ae60';
        if (score >= 60) return '#f39c12';
        return '#e74c3c';
    };

    if (loading) {
        return (
            <div className="progress-tracker">
                <div className="loading-spinner">Loading progress...</div>
            </div>
        );
    }

    return (
        <div className="progress-tracker">
            <h2>📈 Your Learning Progress</h2>

            {/* Statistics Cards */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">📚</div>
                    <div className="stat-info">
                        <div className="stat-value">{stats.completedTopics}/{stats.totalTopics}</div>
                        <div className="stat-label">Topics Completed</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">✅</div>
                    <div className="stat-info">
                        <div className="stat-value">{stats.passedQuizzes}/{stats.totalQuizzes}</div>
                        <div className="stat-label">Quizzes Passed</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">🎯</div>
                    <div className="stat-info">
                        <div 
                            className="stat-value" 
                            style={{ color: getScoreColor(stats.averageScore) }}
                        >
                            {stats.averageScore}%
                        </div>
                        <div className="stat-label">Average Score</div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon">📊</div>
                    <div className="stat-info">
                        <div className="stat-value">{getProgressPercentage()}%</div>
                        <div className="stat-label">Overall Progress</div>
                    </div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="overall-progress">
                <h3>Course Completion</h3>
                <div className="progress-bar-container">
                    <div 
                        className="progress-bar-fill" 
                        style={{ width: `${getProgressPercentage()}%` }}
                    >
                        <span className="progress-label">{getProgressPercentage()}%</span>
                    </div>
                </div>
            </div>

            {/* Topic Progress List */}
            <div className="topic-progress-section">
                <h3>Topic Progress</h3>
                {progress.length === 0 ? (
                    <p className="no-data">No topics enrolled yet.</p>
                ) : (
                    <div className="topic-list">
                        {progress.map((item) => (
                            <div key={item.id} className="topic-progress-item">
                                <div className="topic-header">
                                    <span className="topic-title">
                                        {item.completed ? '✅' : '🔄'} {item.topicTitle || `Topic ${item.topicId}`}
                                    </span>
                                    {item.averageQuizScore > 0 && (
                                        <span 
                                            className="topic-score"
                                            style={{ color: getScoreColor(item.averageQuizScore) }}
                                        >
                                            Score: {item.averageQuizScore}%
                                        </span>
                                    )}
                                </div>
                                <div className="topic-details">
                                    <span>{item.completed ? 'Completed' : 'In Progress'}</span>
                                    {item.completedAt && (
                                        <span className="completion-date">
                                            Completed: {new Date(item.completedAt).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Recent Quiz Attempts */}
            <div className="quiz-attempts-section">
                <h3>Recent Quiz Attempts</h3>
                {quizAttempts.length === 0 ? (
                    <p className="no-data">No quiz attempts yet.</p>
                ) : (
                    <div className="attempts-table">
                        <table>
                            <thead>
                                <tr>
                                    <th>Quiz</th>
                                    <th>Score</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {quizAttempts.slice(0, 10).map((attempt) => (
                                    <tr key={attempt.id}>
                                        <td>{attempt.quiz?.title || 'Quiz'}</td>
                                        <td>
                                            <span 
                                                className="score-badge"
                                                style={{ 
                                                    backgroundColor: getScoreColor(attempt.score),
                                                    color: 'white'
                                                }}
                                            >
                                                {attempt.score}%
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`status-badge ${attempt.isPassed ? 'passed' : 'failed'}`}>
                                                {attempt.isPassed ? 'Passed' : 'Failed'}
                                            </span>
                                        </td>
                                        <td>{new Date(attempt.completedAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProgressTracker;
