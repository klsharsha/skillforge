import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function SkillProgressionLineChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
        <p>No skill progression data available yet.</p>
        <p style={{ fontSize: '14px' }}>Start learning to track your skill development over time!</p>
      </div>
    );
  }

  // Sort data by date
  const sortedData = [...data].sort((a, b) => 
    new Date(a.date) - new Date(b.date)
  );

  // Group by topic
  const topicGroups = {};
  sortedData.forEach(item => {
    if (!topicGroups[item.topicName]) {
      topicGroups[item.topicName] = [];
    }
    topicGroups[item.topicName].push(item);
  });

  const colors = [
    'rgba(54, 162, 235, 1)',
    'rgba(255, 99, 132, 1)',
    'rgba(75, 192, 192, 1)',
    'rgba(153, 102, 255, 1)',
    'rgba(255, 159, 64, 1)',
  ];

  const datasets = Object.keys(topicGroups).map((topicName, index) => {
    const topicData = topicGroups[topicName];
    return {
      label: topicName,
      data: topicData.map(item => ({
        x: new Date(item.date).toLocaleDateString(),
        y: item.levelNumeric,
      })),
      borderColor: colors[index % colors.length],
      backgroundColor: colors[index % colors.length].replace('1)', '0.5)'),
      tension: 0.3,
      borderWidth: 2,
      pointRadius: 5,
      pointHoverRadius: 7,
    };
  });

  const chartData = {
    datasets: datasets,
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: 0,
        max: 4,
        ticks: {
          stepSize: 1,
          callback: function(value) {
            const levels = ['', 'Beginner', 'Intermediate', 'Advanced'];
            return levels[value] || '';
          },
        },
        title: {
          display: true,
          text: 'Skill Level',
          font: {
            size: 14,
            weight: 'bold',
          },
        },
      },
      x: {
        title: {
          display: true,
          text: 'Date',
          font: {
            size: 14,
            weight: 'bold',
          },
        },
      },
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          padding: 15,
          font: {
            size: 12,
          },
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            const levels = ['', 'Beginner', 'Intermediate', 'Advanced'];
            return `${context.dataset.label}: ${levels[context.parsed.y]}`;
          },
        },
      },
    },
  };

  return (
    <div style={{ height: '400px', width: '100%' }}>
      <Line data={chartData} options={options} />
    </div>
  );
}
