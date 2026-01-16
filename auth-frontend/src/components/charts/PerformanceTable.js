import React, { useState } from 'react';
import './PerformanceTable.css';

export default function PerformanceTable({ data }) {
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
        <p>No performance data available yet.</p>
        <p style={{ fontSize: '14px' }}>Quiz attempts will appear here!</p>
      </div>
    );
  }

  // Sorting logic
  const sortedData = [...data].sort((a, b) => {
    let aVal = a[sortConfig.key];
    let bVal = b[sortConfig.key];

    if (sortConfig.key === 'score') {
      aVal = parseInt(aVal) || 0;
      bVal = parseInt(bVal) || 0;
    }

    if (aVal < bVal) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aVal > bVal) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  // Filtering logic
  const filteredData = sortedData.filter(item => {
    const matchesSearch = 
      item.studentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.topicName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.quizName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      filterStatus === 'all' || 
      item.status?.toLowerCase() === filterStatus.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return '⇅';
    return sortConfig.direction === 'asc' ? '↑' : '↓';
  };

  const exportToCSV = () => {
    const headers = ['Student Name', 'Topic', 'Quiz Name', 'Score', 'Date', 'Status', 'Level'];
    const csvData = filteredData.map(row => [
      row.studentName,
      row.topicName,
      row.quizName,
      row.score,
      row.date,
      row.status,
      row.currentLevel
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-report-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="performance-table-container">
      <div className="table-controls">
        <input
          type="text"
          placeholder="Search by student, topic, or quiz..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Status</option>
          <option value="passed">Passed</option>
          <option value="failed">Failed</option>
        </select>
        <button onClick={exportToCSV} className="export-btn">
          📊 Export CSV
        </button>
      </div>

      <div className="table-wrapper">
        <table className="performance-table">
          <thead>
            <tr>
              <th onClick={() => requestSort('studentName')}>
                Student Name {getSortIcon('studentName')}
              </th>
              <th onClick={() => requestSort('topicName')}>
                Topic {getSortIcon('topicName')}
              </th>
              <th onClick={() => requestSort('quizName')}>
                Quiz Name {getSortIcon('quizName')}
              </th>
              <th onClick={() => requestSort('score')}>
                Score {getSortIcon('score')}
              </th>
              <th onClick={() => requestSort('date')}>
                Date {getSortIcon('date')}
              </th>
              <th onClick={() => requestSort('status')}>
                Status {getSortIcon('status')}
              </th>
              <th onClick={() => requestSort('currentLevel')}>
                Level {getSortIcon('currentLevel')}
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map((row, index) => (
              <tr key={index}>
                <td>{row.studentName}</td>
                <td>{row.topicName}</td>
                <td>{row.quizName}</td>
                <td>
                  <span className={`score-badge score-${row.score >= 80 ? 'high' : row.score >= 60 ? 'medium' : 'low'}`}>
                    {row.score}%
                  </span>
                </td>
                <td>{row.date}</td>
                <td>
                  <span className={`status-badge status-${row.status?.toLowerCase()}`}>
                    {row.status}
                  </span>
                </td>
                <td>
                  <span className={`level-badge level-${row.currentLevel?.toLowerCase()}`}>
                    {row.currentLevel}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        Showing {filteredData.length} of {data.length} results
      </div>
    </div>
  );
}
