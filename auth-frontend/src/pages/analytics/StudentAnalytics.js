import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import Sidebar from '../../components/Sidebar';
import AnalyticsSummary from '../../components/charts/AnalyticsSummary';
import TopicPerformancePieChart from '../../components/charts/TopicPerformancePieChart';
import './StudentAnalytics.css';

export default function StudentAnalytics() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [topicPerformance, setTopicPerformance] = useState([]);
  const [error, setError] = useState('');
  
  const email = localStorage.getItem('email');

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch all analytics data
      const [overviewRes, topicPerfRes] = await Promise.all([
        api.get(`/api/analytics/student/${email}/overview`),
        api.get(`/api/analytics/student/${email}/topic-performance`)
      ]);

      setAnalytics(overviewRes.data);
      setTopicPerformance(topicPerfRes.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    if (!email) {
      navigate('/');
      return;
    }
    fetchAnalytics();
  }, [email, navigate, fetchAnalytics]);

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const handleMenuChange = (menuId) => {
    // Navigate back to dashboard with the selected menu active
    navigate('/student-dashboard', { state: { activeMenu: menuId } });
  };

  if (loading) {
    return (
      <div className="analytics-page">
        <Sidebar active="analytics" onChange={handleMenuChange} onLogout={handleLogout} role="student" />
        <div className="analytics-content">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading your analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <Sidebar active="analytics" onChange={handleMenuChange} onLogout={handleLogout} role="student" />
      
      <div className="analytics-content">
        <div className="analytics-header">
          <div>
            <h1>📊 My Learning Analytics</h1>
            <p className="subtitle">Track your progress and identify areas for improvement</p>
          </div>
          <button 
            className="back-btn" 
            onClick={() => navigate('/student-dashboard')}
            style={{
              background: 'linear-gradient(135deg, #6c757d 0%, #5a6268 100%)',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.3s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #5a6268 0%, #4e555b 100%)';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #6c757d 0%, #5a6268 100%)';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            ← Back to Dashboard
          </button>
        </div>

        {error && (
          <div className="error-message">
            <span>⚠️ {error}</span>
            <button onClick={fetchAnalytics}>Retry</button>
          </div>
        )}

        {analytics && (
          <>
            <AnalyticsSummary data={analytics} />

            <div className="charts-grid">
              {/* Topic Performance Pie Chart */}
              <div className="chart-card">
                <div className="chart-header">
                  <h2>� Performance Distribution</h2>
                  <p>Visual representation of your topic performance</p>
                </div>
                <div className="chart-body">
                  <TopicPerformancePieChart data={topicPerformance} />
                </div>
              </div>

              {/* Topic Performance Details */}
              <div className="chart-card">
                <div className="chart-header">
                  <h2>📈 Topic-wise Performance</h2>
                  <p>Detailed breakdown of your performance by topic</p>
                </div>
                <div className="chart-body">
                  <div className="topic-performance-list">
                    {topicPerformance && topicPerformance.length > 0 ? (
                      topicPerformance.map((topic, index) => (
                        <div key={index} className="topic-item">
                          <div className="topic-info">
                            <h4>{topic.topicName || topic.topic}</h4>
                            <p className="topic-meta">
                              {topic.quizzesTaken || 0} attempts • {topic.quizzesPassed || 0} passed
                            </p>
                          </div>
                          <div className="topic-score-bar">
                            <div 
                              className="score-progress" 
                              style={{
                                width: `${topic.averageScore || 0}%`,
                                background: `linear-gradient(135deg, ${topic.averageScore >= 80 ? '#10b981' : topic.averageScore >= 60 ? '#f59e0b' : '#ef4444'}, ${topic.averageScore >= 80 ? '#059669' : topic.averageScore >= 60 ? '#d97706' : '#dc2626'})`
                              }}
                            ></div>
                          </div>
                          <div className="topic-score-value">{topic.averageScore || 0}%</div>
                        </div>
                      ))
                    ) : (
                      <p className="empty-state">No topic performance data available</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Strengths and Weaknesses */}
            <div className="insights-section">
              <div className="insight-card strengths">
                <h3>💪 Your Strengths</h3>
                {analytics.strengths && analytics.strengths.length > 0 ? (
                  <ul>
                    {analytics.strengths.map((strength, index) => (
                      <li key={index}>
                        <span className="check-icon">✓</span> {strength}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-state">Keep practicing to identify your strengths!</p>
                )}
              </div>

              <div className="insight-card weaknesses">
                <h3>📚 Areas for Improvement</h3>
                {analytics.weaknesses && analytics.weaknesses.length > 0 ? (
                  <ul>
                    {analytics.weaknesses.map((weakness, index) => (
                      <li key={index}>
                        <span className="warning-icon">!</span> {weakness}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="empty-state">Great job! No major weaknesses identified.</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
