import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api';
import Sidebar from '../../components/Sidebar';
import PerformanceTable from '../../components/charts/PerformanceTable';
import './InstructorAnalytics.css';

export default function InstructorAnalytics() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [studentsData, setStudentsData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('all');
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalAttempts: 0,
    averageScore: 0,
    passRate: 0
  });
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch students overview and courses
      const [studentsRes, coursesRes] = await Promise.all([
        api.get('/api/analytics/instructor/students-overview'),
        api.get('/courses')
      ]);

      setStudentsData(studentsRes.data);
      setFilteredData(studentsRes.data);
      setCourses(coursesRes.data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  const calculateStats = useCallback(() => {
    if (filteredData.length === 0) {
      setStats({ totalStudents: 0, totalAttempts: 0, averageScore: 0, passRate: 0 });
      return;
    }

    const uniqueStudents = new Set(filteredData.map(d => d.studentEmail)).size;
    const totalAttempts = filteredData.length;
    const totalScore = filteredData.reduce((sum, d) => sum + (d.score || 0), 0);
    const averageScore = totalScore / totalAttempts;
    const passedAttempts = filteredData.filter(d => d.status === 'Passed').length;
    const passRate = (passedAttempts / totalAttempts) * 100;

    setStats({
      totalStudents: uniqueStudents,
      totalAttempts,
      averageScore: averageScore.toFixed(1),
      passRate: passRate.toFixed(1)
    });
  }, [filteredData]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    calculateStats();
  }, [calculateStats]);

  const handleCourseFilter = async (courseId) => {
    setSelectedCourse(courseId);
    
    if (courseId === 'all') {
      setFilteredData(studentsData);
      return;
    }

    try {
      const res = await api.get(`/api/analytics/instructor/students-overview/course/${courseId}`);
      setFilteredData(res.data);
    } catch (err) {
      console.error('Error filtering by course:', err);
      setError('Failed to filter data. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const handleMenuChange = (menuId) => {
    // Navigate back to dashboard with the selected menu active
    navigate('/instructor-dashboard', { state: { activeMenu: menuId } });
  };

  if (loading) {
    return (
      <div className="instructor-analytics-page">
        <Sidebar active="analytics" onChange={handleMenuChange} onLogout={handleLogout} role="instructor" />
        <div className="analytics-content">
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Loading analytics data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="instructor-analytics-page">
      <Sidebar active="analytics" onChange={handleMenuChange} onLogout={handleLogout} role="instructor" />
      
      <div className="analytics-content">
        <div className="analytics-header">
          <div>
            <h1>📊 Student Performance Analytics</h1>
            <p className="subtitle">Monitor student progress and identify areas needing attention</p>
          </div>
          <button 
            className="back-btn" 
            onClick={() => navigate('/instructor-dashboard')}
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
            <button onClick={fetchData}>Retry</button>
          </div>
        )}

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ color: '#007bff' }}>👥</div>
            <div className="stat-content">
              <h3>Total Students</h3>
              <div className="stat-value">{stats.totalStudents}</div>
              <p className="stat-label">Unique learners</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: '#28a745' }}>📝</div>
            <div className="stat-content">
              <h3>Quiz Attempts</h3>
              <div className="stat-value">{stats.totalAttempts}</div>
              <p className="stat-label">Total submissions</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: '#ffc107' }}>📊</div>
            <div className="stat-content">
              <h3>Average Score</h3>
              <div className="stat-value">{stats.averageScore}%</div>
              <p className="stat-label">Across all quizzes</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ color: '#17a2b8' }}>✓</div>
            <div className="stat-content">
              <h3>Pass Rate</h3>
              <div className="stat-value">{stats.passRate}%</div>
              <p className="stat-label">Success percentage</p>
            </div>
          </div>
        </div>

        {/* Course Filter */}
        <div className="filter-section">
          <label htmlFor="course-filter">Filter by Course:</label>
          <select
            id="course-filter"
            value={selectedCourse}
            onChange={(e) => handleCourseFilter(e.target.value)}
            className="course-select"
          >
            <option value="all">All Courses</option>
            {courses.map(course => (
              <option key={course.id} value={course.id}>
                {course.name}
              </option>
            ))}
          </select>
        </div>

        {/* Performance Table */}
        <div className="table-section">
          <h2>📋 Detailed Student Performance</h2>
          <PerformanceTable data={filteredData} />
        </div>

        {/* Level Distribution */}
        <div className="level-distribution">
          <h2>🎯 Skill Level Distribution</h2>
          <div className="level-bars">
            {['Beginner', 'Intermediate', 'Advanced'].map(level => {
              const count = filteredData.filter(d => d.currentLevel === level).length;
              const percentage = filteredData.length > 0 
                ? ((count / filteredData.length) * 100).toFixed(1) 
                : 0;
              
              return (
                <div key={level} className="level-bar-container">
                  <div className="level-info">
                    <span className="level-name">{level}</span>
                    <span className="level-count">{count} students ({percentage}%)</span>
                  </div>
                  <div className="level-bar">
                    <div 
                      className={`level-fill level-${level.toLowerCase()}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
