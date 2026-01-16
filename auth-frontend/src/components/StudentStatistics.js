import React, { useState, useEffect } from 'react';
import api from '../api';
import TopicPerformancePieChart from './charts/TopicPerformancePieChart';
import './StudentStatistics.css';

export default function StudentStatistics({ student }) {
  const [analytics, setAnalytics] = useState(null);
  const [topicPerformance, setTopicPerformance] = useState([]);
  const [skillProgression, setSkillProgression] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (student) {
      fetchStudentStatistics();
    }
  }, [student]);

  const fetchStudentStatistics = async () => {
    setLoading(true);
    setError('');

    try {
      console.log('📊 Fetching statistics for student:', student.email);
      
      const [overviewRes, topicPerfRes, progressionRes] = await Promise.all([
        api.get(`/api/analytics/student/${student.email}/overview`),
        api.get(`/api/analytics/student/${student.email}/topic-performance`),
        api.get(`/api/analytics/student/${student.email}/skill-progression`)
      ]);

      console.log('📈 Overview data:', overviewRes.data);
      console.log('📚 Topic performance data:', topicPerfRes.data);
      console.log('🎯 Skill progression data:', progressionRes.data);

      setAnalytics(overviewRes.data);
      setTopicPerformance(topicPerfRes.data);
      setSkillProgression(progressionRes.data);
    } catch (err) {
      console.error('❌ Error fetching student statistics:', err);
      console.error('Error details:', err.response?.data);
      setError('Failed to load student statistics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!student) {
    return (
      <div className="student-statistics-container">
        <div className="no-selection">
          <div className="no-selection-icon">📊</div>
          <h2>Select a Student</h2>
          <p>Choose a student from the list to view their detailed statistics and performance data</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="student-statistics-container">
        <div className="loading-box">
          <div className="spinner"></div>
          <p>Loading statistics for {student.name}...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-statistics-container">
        <div className="error-box">
          <span>⚠️ {error}</span>
          <button onClick={fetchStudentStatistics} className="retry-btn">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="student-statistics-container">
      {/* Student Header */}
      <div className="stats-header">
        <div className="student-header-info">
          <div className="student-header-avatar">
            <span>{student.name.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <h2>{student.name}</h2>
            <p className="student-header-email">{student.email}</p>
          </div>
        </div>
        <div className="level-badge-large" style={{ 
          background: student.currentLevel === 'Advanced' ? 'linear-gradient(135deg, #28a745 0%, #20c997 100%)' :
                     student.currentLevel === 'Intermediate' ? 'linear-gradient(135deg, #17a2b8 0%, #0dcaf0 100%)' :
                     'linear-gradient(135deg, #ffc107 0%, #fd7e14 100%)'
        }}>
          <span className="level-icon">
            {student.currentLevel === 'Advanced' ? '🏆' : student.currentLevel === 'Intermediate' ? '📚' : '🌱'}
          </span>
          <span>{student.currentLevel}</span>
        </div>
      </div>

      {/* Analytics Summary Cards */}
      {analytics && (
        <div className="analytics-summary-grid">
          <div className="summary-card">
            <div className="summary-icon" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
              📝
            </div>
            <div className="summary-content">
              <h3>Quizzes Taken</h3>
              <div className="summary-value">{analytics.totalQuizzesTaken || 0}</div>
              <p className="summary-label">Total attempts</p>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-icon" style={{ background: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)' }}>
              ✓
            </div>
            <div className="summary-content">
              <h3>Passed Quizzes</h3>
              <div className="summary-value">{analytics.totalQuizzesPassed || 0}</div>
              <p className="summary-label">Successfully completed</p>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-icon" style={{ background: 'linear-gradient(135deg, #ffc107 0%, #fd7e14 100%)' }}>
              📊
            </div>
            <div className="summary-content">
              <h3>Average Score</h3>
              <div className="summary-value">{analytics.overallAverageScore ? analytics.overallAverageScore.toFixed(1) : 0}%</div>
              <p className="summary-label">Overall performance</p>
            </div>
          </div>

          <div className="summary-card">
            <div className="summary-icon" style={{ background: 'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)' }}>
              ⏱️
            </div>
            <div className="summary-content">
              <h3>Study Time</h3>
              <div className="summary-value">{analytics.totalStudyHours || 0}h</div>
              <p className="summary-label">Total hours invested</p>
            </div>
          </div>
        </div>
      )}

      {/* Pie Chart for Performance Distribution */}
      {topicPerformance && topicPerformance.length > 0 && (
        <div className="performance-section">
          <h3 className="section-title">📊 Performance Distribution</h3>
          <div className="pie-chart-container">
            <TopicPerformancePieChart data={topicPerformance} />
          </div>
        </div>
      )}

      {/* Topic Performance Section */}
      {topicPerformance && topicPerformance.length > 0 && (
        <div className="performance-section">
          <h3 className="section-title">📈 Topic-wise Performance</h3>
          <div className="topics-grid">
            {topicPerformance.map((topic, index) => (
              <div key={index} className="topic-performance-card">
                <div className="topic-header">
                  <h4>{topic.topicName || topic.topic}</h4>
                  <span className="topic-score" style={{
                    background: (topic.averageScore || topic.score) >= 80 ? 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)' :
                               (topic.averageScore || topic.score) >= 60 ? 'linear-gradient(135deg, #ffc107 0%, #fd7e14 100%)' :
                               'linear-gradient(135deg, #e74c3c 0%, #c0392b 100%)'
                  }}>
                    {topic.averageScore || topic.score || 0}%
                  </span>
                </div>
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar-fill" 
                    style={{ 
                      width: `${topic.averageScore || topic.score || 0}%`,
                      background: (topic.averageScore || topic.score) >= 80 ? 'linear-gradient(90deg, #00b894 0%, #00cec9 100%)' :
                                 (topic.averageScore || topic.score) >= 60 ? 'linear-gradient(90deg, #ffc107 0%, #fd7e14 100%)' :
                                 'linear-gradient(90deg, #e74c3c 0%, #c0392b 100%)'
                    }}
                  ></div>
                </div>
                <div className="topic-stats">
                  <span>Attempts: {topic.quizzesTaken || topic.attempts || 0}</span>
                  <span>Passed: {topic.quizzesPassed || 0}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skill Progression Chart */}
      {skillProgression && skillProgression.length > 0 && (
        <div className="progression-section">
          <h3 className="section-title">📉 Skill Progression Timeline</h3>
          <div className="progression-chart">
            {skillProgression.map((point, index) => (
              <div key={index} className="progression-point">
                <div className="progression-marker" style={{
                  background: (point.score || 0) >= 80 ? '#00b894' :
                             (point.score || 0) >= 60 ? '#ffc107' : '#e74c3c'
                }}>
                  <span className="progression-score">{point.score || 0}</span>
                </div>
                <div className="progression-label">
                  <p className="progression-date">{new Date(point.date).toLocaleDateString()}</p>
                  <p className="progression-topic">{point.topicName || point.topic || 'Quiz'}</p>
                </div>
                {index < skillProgression.length - 1 && <div className="progression-line"></div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strengths and Weaknesses */}
      {topicPerformance && topicPerformance.length > 0 && (
        <div className="insights-section">
          <div className="insights-grid">
            <div className="insight-card strengths-card">
              <h3>💪 Strengths</h3>
              <div className="insight-list">
                {topicPerformance
                  .filter(t => (t.averageScore || t.score || 0) >= 70)
                  .sort((a, b) => (b.averageScore || b.score || 0) - (a.averageScore || a.score || 0))
                  .slice(0, 5)
                  .map((topic, index) => (
                    <div key={index} className="insight-item">
                      <span className="insight-icon">✓</span>
                      <div className="insight-details">
                        <span className="insight-topic">{topic.topicName || topic.topic}</span>
                        <span className="insight-meta">{topic.quizzesPassed || 0}/{topic.quizzesTaken || 0} passed</span>
                      </div>
                      <span className="insight-score">{topic.averageScore || topic.score || 0}%</span>
                    </div>
                  ))}
                {topicPerformance.filter(t => (t.averageScore || t.score || 0) >= 70).length === 0 && (
                  <p className="no-data">Keep practicing to build strengths! 🎯</p>
                )}
              </div>
            </div>

            <div className="insight-card weaknesses-card">
              <h3>📚 Areas for Improvement</h3>
              <div className="insight-list">
                {topicPerformance
                  .filter(t => (t.averageScore || t.score || 0) < 60)
                  .sort((a, b) => (a.averageScore || a.score || 0) - (b.averageScore || b.score || 0))
                  .slice(0, 5)
                  .map((topic, index) => (
                    <div key={index} className="insight-item">
                      <span className="insight-icon">⚠️</span>
                      <span className="insight-topic-simple">{topic.topicName || topic.topic}</span>
                      <span className="insight-score">{topic.averageScore || topic.score || 0}%</span>
                    </div>
                  ))}
                {topicPerformance.filter(t => (t.averageScore || t.score || 0) < 60).length === 0 && (
                  <p className="no-data">Great job! No weak areas identified. 🎉</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
