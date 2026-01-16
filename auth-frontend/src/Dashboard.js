import React, { useEffect, useState } from "react";
import Navbar from "./Navbar";
import Sidebar from "./components/Sidebar";
import { useNavigate } from "react-router-dom";
import api from "./api"; // Use configured api
import CourseForm from "./components/CourseForm";
import CourseList from "./components/CourseList";
import StudentDashboard from "./pages/StudentDashboard";

function Dashboard() {
  const role = localStorage.getItem("role");
  const email = localStorage.getItem("email");
  const nav = useNavigate();
  const [content, setContent] = useState("");
  const [courses, setCourses] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);

  const fetchCourses = async () => {
    try {
      const res = await api.get(`/courses?email=${email}`);
      setCourses(res.data);
    } catch (err) {
      console.error("Failed to fetch courses");
    }
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingCourse(null);
  };

  const handleCourseUpdated = () => {
    fetchCourses();
    setEditingCourse(null);
  };

  useEffect(() => {
    if (!role) {
      nav("/");
      return;
    }

    // Fetch dashboard content from backend to verify token
    const fetchContent = async () => {
      try {
        let endpoint = "";
        if (role === "STUDENT") endpoint = "/student/dashboard";
        else if (role === "INSTRUCTOR") endpoint = "/instructor/dashboard";
        else if (role === "ADMIN") endpoint = "/admin/dashboard";

        const res = await api.get(endpoint);
        setContent(res.data);
      } catch (err) {
        // If 403 or 401, redirect to login
        localStorage.clear();
        nav("/");
      }
    };

    fetchContent();

    if (role === "INSTRUCTOR" || role === "ADMIN") {
      fetchCourses();
    }
  }, [role, nav, email]);

  return (
    <div className="app-shell">
      <Navbar role={role} />
      <div className="sf-layout">
        <Sidebar role={role} />
        <main className="sf-content">
          {role === "STUDENT" ? (
            <StudentDashboard />
          ) : (
            <div className="page stack">
              <div className="section-heading">
                <div>
                  <p className="hint">Welcome back</p>
                  <h1>{role} Dashboard</h1>
                </div>
              </div>

              <div className="card subtle-card">
                <h3>Backend Response</h3>
                <p>{content || "Loading..."}</p>
              </div>

              {(role === "INSTRUCTOR" || role === "ADMIN") && (
                <div className="stack">
                  <CourseForm 
                    onCourseAdded={editingCourse ? handleCourseUpdated : fetchCourses} 
                    editingCourse={editingCourse}
                    onCancelEdit={handleCancelEdit}
                  />
                  <CourseList 
                    courses={courses} 
                    onCourseDeleted={fetchCourses}
                    onEditCourse={handleEditCourse}
                  />
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
