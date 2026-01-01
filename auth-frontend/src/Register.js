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
    <div style={{ maxWidth: "400px", margin: "50px auto", padding: "20px", border: "1px solid #ccc", borderRadius: "5px" }}>
      <h2 style={{ textAlign: "center" }}>Register</h2>
      {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}

      <form onSubmit={register}>
        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px" }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            required
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px" }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
            required
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label style={{ display: "block", marginBottom: "5px" }}>Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
          >
            <option value="STUDENT">Student</option>
            <option value="INSTRUCTOR">Instructor</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>

        <button
          type="submit"
          style={{ width: "100%", padding: "10px", backgroundColor: "#28a745", color: "white", border: "none", borderRadius: "3px", cursor: "pointer" }}
        >
          Register
        </button>
      </form>

      <p style={{ textAlign: "center", marginTop: "15px" }}>
        Already have an account? <a href="/">Login here</a>
      </p>
    </div>
  );
}

export default Register;
