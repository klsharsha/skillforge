import React, { useState, useEffect } from 'react';
import api from '../api';
import './StudentList.css';

export default function StudentList({ onSelectStudent, selectedStudent }) {
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllStudents();
  }, []);

  useEffect(() => {
    filterStudents();
  }, [searchTerm, students]);

  const fetchAllStudents = async () => {
    setLoading(true);
    setError('');
    
    try {
      const res = await api.get('/api/analytics/instructor/students-overview');
      // Get unique students from the overview data
      const uniqueStudents = [];
      const emailSet = new Set();
      
      res.data.forEach(item => {
        if (!emailSet.has(item.studentEmail)) {
          emailSet.add(item.studentEmail);
          uniqueStudents.push({
            email: item.studentEmail,
            name: item.studentName || item.studentEmail.split('@')[0],
            currentLevel: item.currentLevel || 'Beginner',
            totalAttempts: 0,
            averageScore: 0
          });
        }
      });

      // Calculate statistics for each student
      uniqueStudents.forEach(student => {
        const studentAttempts = res.data.filter(item => item.studentEmail === student.email);
        student.totalAttempts = studentAttempts.length;
        
        if (studentAttempts.length > 0) {
          const totalScore = studentAttempts.reduce((sum, item) => sum + (item.score || 0), 0);
          student.averageScore = (totalScore / studentAttempts.length).toFixed(1);
        }
      });

      setStudents(uniqueStudents);
      setFilteredStudents(uniqueStudents);
      console.log('✅ Loaded students:', uniqueStudents);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError('Failed to load students. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    if (!searchTerm.trim()) {
      setFilteredStudents(students);
      return;
    }

    const term = searchTerm.toLowerCase();
    const filtered = students.filter(student =>
      student.name.toLowerCase().includes(term) ||
      student.email.toLowerCase().includes(term)
    );
    setFilteredStudents(filtered);
  };

  const getLevelColor = (level) => {
    switch (level) {
      case 'Beginner':
        return '#ffc107';
      case 'Intermediate':
        return '#17a2b8';
      case 'Advanced':
        return '#28a745';
      default:
        return '#6c757d';
    }
  };

  const getLevelIcon = (level) => {
    switch (level) {
      case 'Beginner':
        return '🌱';
      case 'Intermediate':
        return '📚';
      case 'Advanced':
        return '🏆';
      default:
        return '👤';
    }
  };

  if (loading) {
    return (
      <div className="student-list-container">
        <div className="loading-box">
          <div className="spinner"></div>
          <p>Loading students...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="student-list-container">
        <div className="error-box">
          <span>⚠️ {error}</span>
          <button onClick={fetchAllStudents} className="retry-btn">Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="student-list-container">
      <div className="student-list-header">
        <h2>👥 All Students</h2>
        <p className="student-count">{filteredStudents.length} student{filteredStudents.length !== 1 ? 's' : ''}</p>
      </div>

      <div className="search-box">
        <input
          type="text"
          placeholder="🔍 Search by email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="students-email-list">
        {filteredStudents.length === 0 ? (
          <div className="no-students">
            <p>No students found</p>
          </div>
        ) : (
          filteredStudents.map((student) => (
            <div
              key={student.email}
              className={`student-email-item ${selectedStudent?.email === student.email ? 'selected' : ''}`}
              onClick={() => {
                console.log('👤 Selected student:', student);
                onSelectStudent(student);
              }}
            >
              <div className="email-icon">
                <span>📧</span>
              </div>
              <div className="email-text">
                <p className="email-address">{student.email}</p>
              </div>
              {selectedStudent?.email === student.email && (
                <div className="selected-check">
                  <span>✓</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
