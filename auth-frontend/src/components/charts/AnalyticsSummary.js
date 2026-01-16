import React from 'react';
import './AnalyticsSummary.css';

export default function AnalyticsSummary({ data }) {
  if (!data) {
    return <div>Loading analytics...</div>;
  }

  const cards = [
    {
      title: 'Overall Average',
      value: `${data.overallAverageScore?.toFixed(1) || 0}%`,
      icon: '📊',
      color: '#007bff',
      subtitle: 'Across all quizzes'
    },
    {
      title: 'Quizzes Taken',
      value: data.totalQuizzesTaken || 0,
      icon: '📝',
      color: '#28a745',
      subtitle: `${data.totalQuizzesPassed || 0} passed`
    },
    {
      title: 'Topics Enrolled',
      value: data.totalTopicsEnrolled || 0,
      icon: '📚',
      color: '#ffc107',
      subtitle: `${data.totalTopicsCompleted || 0} completed`
    },
    {
      title: 'Current Level',
      value: data.currentAdaptiveLevel || 'Beginner',
      icon: '🎯',
      color: '#17a2b8',
      subtitle: 'Adaptive learning'
    }
  ];

  return (
    <div className="analytics-summary">
      {cards.map((card, index) => (
        <div key={index} className="summary-card" style={{ borderTopColor: card.color }}>
          <div className="card-icon" style={{ color: card.color }}>
            {card.icon}
          </div>
          <div className="card-content">
            <h3>{card.title}</h3>
            <div className="card-value" style={{ color: card.color }}>
              {card.value}
            </div>
            <p className="card-subtitle">{card.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
