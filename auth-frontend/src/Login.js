import React, { useState } from "react";
import api from "./api";
import { useNavigate } from "react-router-dom";

function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function login(e) {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/login", { email, password });
      
      // Save to localStorage first
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("email", res.data.email);
      
      // Small delay to let state update before navigation
      setTimeout(() => {
        // Redirect based on role
        if (res.data.role === "STUDENT") {
          nav("/student-dashboard", { replace: true });
        } else if (res.data.role === "INSTRUCTOR" || res.data.role === "ADMIN") {
          nav("/instructor-dashboard", { replace: true });
        } else {
          nav("/", { replace: true });
        }
      }, 100);
    } catch (err) {
      console.error("Login error:", err);
      setError(err.response?.data?.message || "Invalid credentials");
    }
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <div className="auth-header">
          <h2>Welcome back</h2>
          <p className="hint">Sign in to continue your learning.</p>
        </div>

        {error && <p className="error">{error}</p>}

        <form className="form" onSubmit={login}>
          <div className="field">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">Login</button>
        </form>

        <p style={{ textAlign: "center", marginTop: "12px" }}>
          Don't have an account? <a href="/register">Register</a>
        </p>
      </div>
    </div>
  );
}

export default Login;
