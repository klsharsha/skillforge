import React from "react";
import "./navbar.css";

function Navbar({ role }) {
  return (
    <nav className="navbar">
      <h2 className="logo">Role Dashboard</h2>

      <div className="dropdown">
        <button className="dropbtn">
          {role} Menu ▼
        </button>

        <div className="dropdown-content">
          {role === "STUDENT" && (
            <>
              <a href="#!">Learning</a>
              <a href="#!">Courses</a>
              <a href="#!">Profile</a>
            </>
          )}

          {role === "INSTRUCTOR" && (
            <>
              <a href="#!">Course Upload</a>
              <a href="#!">My Students</a>
              <a href="#!">Earnings</a>
            </>
          )}

          {role === "ADMIN" && (
            <>
              <a href="#!">User Management</a>
              <a href="#!">System Settings</a>
              <a href="#!">Reports</a>
            </>
          )}
          <a href="#!" onClick={() => { localStorage.clear(); window.location.href = "/"; }} style={{ borderTop: "1px solid #ddd", color: "red" }}>Logout</a>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
