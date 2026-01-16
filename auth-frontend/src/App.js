import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Suspense, lazy } from "react";
import "./App.css";
import Login from "./Login";
import Register from "./Register";
import InstructorDashboard from "./pages/InstructorDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import CourseDetail from "./pages/CourseDetail";
import QuizManager from "./pages/QuizManager";
import StudentAnalytics from "./pages/analytics/StudentAnalytics";
import InstructorAnalytics from "./pages/analytics/InstructorAnalytics";

const QuizStandalone = lazy(() => import("./pages/QuizStandalone"));

function AppRoutes() {
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState(localStorage.getItem("role"));

  useEffect(() => {
    // Check if role changed and redirect if needed
    const currentRole = localStorage.getItem("role");
    if (currentRole && currentRole !== role) {
      setRole(currentRole);
      // Only redirect if we're on the login page
      if (location.pathname === "/" || location.pathname === "") {
        if (currentRole === "STUDENT") {
          navigate("/student-dashboard", { replace: true });
        } else if (currentRole === "INSTRUCTOR" || currentRole === "ADMIN") {
          navigate("/instructor-dashboard", { replace: true });
        }
      }
    }
  }, [role, navigate, location.pathname]);

  return (
    <Suspense fallback={<div style={{ padding: 20 }}>Loading...</div>}>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route 
          path="/instructor-dashboard" 
          element={role === "INSTRUCTOR" || role === "ADMIN" ? <InstructorDashboard /> : <Login />} 
        />
        <Route 
          path="/student-dashboard" 
          element={role === "STUDENT" ? <StudentDashboard /> : <Login />} 
        />
        <Route 
          path="/student-analytics" 
          element={role === "STUDENT" ? <StudentAnalytics /> : <Login />} 
        />
        <Route 
          path="/instructor-analytics" 
          element={role === "INSTRUCTOR" || role === "ADMIN" ? <InstructorAnalytics /> : <Login />} 
        />
        <Route path="/course/:courseId" element={<CourseDetail />} />
        <Route path="/quiz/manage/:quizId" element={role === "INSTRUCTOR" || role === "ADMIN" ? <QuizManager /> : <Login />} />
        <Route path="/quiz/:quizId" element={<QuizStandalone />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
