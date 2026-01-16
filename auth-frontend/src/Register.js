import React, { useState } from "react";
import api from "./api";
import { useNavigate } from "react-router-dom";

function Register() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [error, setError] = useState("");

  async function register(e) {
    e.preventDefault();

    try {
      await api.post("/auth/register", {
        email,
        password,
        role
      });

      alert("Registered successfully! Please login.");
      nav("/");

    } catch (err) {
      console.error("Registration Error:", err);
      if (err.response) {
        // The server responded with a status code that falls out of the range of 2xx
        setError(err.response.data || `Registration failed: ${err.response.statusText}`);
      } else if (err.request) {
        // The request was made but no response was received
        setError("Network Error: Could not connect to the server. Is the backend running?");
      } else {
        // Something happened in setting up the request that triggered an Error
        setError("Error: " + err.message);
      }
    }
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <div className="auth-header">
          <h2>Create account</h2>
          <p className="hint">Pick your role and start.</p>
        </div>

        {error && <p className="error">{error}</p>}

        <form className="form" onSubmit={register}>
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

          <div className="field">
            <label>Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="STUDENT">Student</option>
              <option value="INSTRUCTOR">Instructor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary btn-block">Register</button>
        </form>

        <p style={{ textAlign: "center", marginTop: "12px" }}>
          Already have an account? <a href="/">Login</a>
        </p>
      </div>
    </div>
  );
}

export default Register;
