// src/pages/AdminDashboard.js
import React from "react";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.clear();
        sessionStorage.clear();
        navigate("/", { replace: true });
    };

    return (
        <div className="page stack">
            <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h1>Admin Dashboard</h1>
                    <p className="hint">Manage users, roles, and system configuration.</p>
                </div>
                <button
                    onClick={handleLogout}
                    className="btn"
                    style={{
                        background: "linear-gradient(135deg, #ff6b6b, #d64545)",
                        color: "white",
                        border: "none",
                        padding: "10px 14px",
                        borderRadius: "8px",
                        fontWeight: 700,
                        cursor: "pointer",
                        boxShadow: "0 6px 14px rgba(214, 69, 69, 0.25)"
                    }}
                >
                    Logout
                </button>
            </div>
        </div>
    );
}
