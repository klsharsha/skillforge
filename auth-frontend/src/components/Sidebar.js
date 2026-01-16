import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './sidebar.css';

export default function Sidebar({ active, onChange, role, onLogout }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const instructorMenuItems = [
    { id: 'students', label: 'Students', icon: '👥', path: null },
    { id: 'courses', label: 'Courses', icon: '📚', path: null },
    { id: 'topics', label: 'Topics', icon: '📝', path: null },
    { id: 'evaluations', label: 'Pending Evaluations', icon: '✅', path: null },
    { id: 'analytics', label: 'Analytics', icon: '📊', path: '/instructor-analytics' },
  ];

  const studentMenuItems = [
    { id: 'courses', label: 'My Courses', icon: '📚', path: null },
    { id: 'progress', label: 'Progress', icon: '📈', path: null },
    { id: 'quizzes', label: 'My Quizzes', icon: '❓', path: null },
    { id: 'analytics', label: 'Analytics', icon: '📊', path: '/student-analytics' },
  ];

  const menuItems = role === 'student' ? studentMenuItems : instructorMenuItems;

  const handleMenuClick = (menuId, path) => {
    if (path) {
      navigate(path);
    } else if (onChange) {
      onChange(menuId);
    }
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.clear();
      window.location.href = '/';
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button className="sidebar-toggle-btn" onClick={() => setIsOpen(!isOpen)} title="Toggle Menu">
        <span className="hamburger-icon">☰</span>
      </button>

      {/* Overlay */}
      {isOpen && <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />}

      {/* Sidebar */}
      <aside className={`sf-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sf-sidebar__header">
          <div className="sf-sidebar__brand">SkillForge</div>
          <button className="sf-sidebar__close" onClick={() => setIsOpen(false)} title="Close">
            ✕
          </button>
        </div>
        <nav className="sf-sidebar__nav">
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`sf-sidebar__item ${active === item.id ? 'active' : ''}`}
              onClick={() => {
                handleMenuClick(item.id, item.path);
                setIsOpen(false);
              }}
              title={item.label}
            >
              <span className="sf-sidebar__icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sf-sidebar__footer">
          <button
            className="sf-sidebar__item logout"
            onClick={() => {
              handleLogout();
              setIsOpen(false);
            }}
            title="Logout"
          >
            <span className="sf-sidebar__icon">🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
