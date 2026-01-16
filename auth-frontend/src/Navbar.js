import React from "react";
import "./App.css";

function Navbar({ role }) {
  const items = {
    STUDENT: ["Learning", "Courses", "Profile"],
    INSTRUCTOR: ["Course Upload", "My Students", "Earnings"],
    ADMIN: ["User Management", "System Settings", "Reports"],
  };

  return (
    <header className="navbar">
      <div className="nav-brand">SkillFlow</div>
      <div className="nav-actions">
        <div className="pill">{role || "Guest"}</div>
        <div className="dropdown">
          <button className="btn btn-ghost">Menu</button>
          <div className="dropdown-menu">
            {(items[role] || []).map((label) => (
              <a key={label} href="#!">{label}</a>
            ))}
            <button
              onClick={() => { localStorage.clear(); window.location.href = "/"; }}
              style={{ color: "#dc2626", borderTop: "1px solid var(--border)" }}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
