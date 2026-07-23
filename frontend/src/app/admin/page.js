"use client";

import { useState, useEffect } from "react";

export default function Admin() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [secret, setSecret] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [actionLoading, setActionLoading] = useState(null); // ID of student being approved

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8787";

  // Check sessionStorage on mount
  useEffect(() => {
    const savedSecret = sessionStorage.getItem("admin_secret");
    if (savedSecret) {
      setSecret(savedSecret);
      verifySecret(savedSecret);
    }
  }, []);

  const verifySecret = async (secretToVerify) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/admin/students`, {
        headers: {
          Authorization: `Bearer ${secretToVerify}`,
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error("Invalid admin secret key.");
        } else {
          throw new Error("Could not connect to the admin portal.");
        }
      }

      const data = await res.json();
      setStudents(data);
      setIsAuthorized(true);
      setSecret(secretToVerify);
      sessionStorage.setItem("admin_secret", secretToVerify);
    } catch (err) {
      setError(err.message);
      sessionStorage.removeItem("admin_secret");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (!passwordInput.trim()) return;
    verifySecret(passwordInput.trim());
  };

  const handleApprove = async (id) => {
    setActionLoading(id);
    setMessage({ type: "", text: "" });
    try {
      const res = await fetch(`${API_URL}/api/admin/students/${id}/approve`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secret}`,
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to approve student.");
      }

      setMessage({ type: "success", text: "Student registration approved successfully!" });
      // Update local state
      setStudents((prev) =>
        prev.map((student) =>
          student.id === id ? { ...student, status: "approved" } : student
        )
      );
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_secret");
    setIsAuthorized(false);
    setSecret("");
    setPasswordInput("");
    setStudents([]);
    setError("");
    setMessage({ type: "", text: "" });
  };

  // ---------------- LOCK SCREEN (NOT AUTHORIZED) ----------------
  if (!isAuthorized) {
    return (
      <div className="animate-fade-in flex-center" style={{ minHeight: "80vh", flexDirection: "column" }}>
        <div className="glass-panel" style={{ width: "100%", maxWidth: "450px", textAlign: "center" }}>
          <div style={{
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            background: "rgba(99, 102, 241, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 1.5rem auto",
            color: "var(--primary)"
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="32" height="32">
              <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 0 0-5.25 5.25v3a3 3 0 0 0-3 3v6.75a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3v-6.75a3 3 0 0 0-3-3v-3c0-2.9-2.35-5.25-5.25-5.25Zm3.75 8.25v-3a3.75 3.75 0 1-0-7.5 3.75 3.75 0 0-0-3.75 3.75v3h7.5Z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem", background: "linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Admin Authorization
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginBottom: "2rem" }}>
            Please enter your administrator secret key to manage registrations.
          </p>

          {error && (
            <div className="alert alert-error">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z" clipRule="evenodd" />
              </svg>
              <div>{error}</div>
            </div>
          )}

          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="secretKey">Secret Key</label>
              <input
                type="password"
                id="secretKey"
                className="form-input"
                placeholder="••••••••••••••••"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ marginTop: "1rem" }} disabled={loading}>
              {loading ? "Verifying..." : "Access Dashboard"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ---------------- ADMIN PANEL (AUTHORIZED) ----------------
  const pendingCount = students.filter((s) => s.status === "pending").length;

  return (
    <div className="animate-fade-in">
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem", marginBottom: "3rem" }}>
        <div>
          <h1 style={{ fontSize: "2.8rem", background: "linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Admin Portal
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
            Review, approve, and manage registered student accounts.
          </p>
        </div>
        <button onClick={handleLogout} className="btn btn-primary" style={{ width: "auto", background: "rgba(255, 255, 255, 0.05)", border: "1px solid var(--card-border)", color: "var(--text-primary)" }}>
          Lock Portal
        </button>
      </header>

      {/* Analytics stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.5rem", marginBottom: "3rem" }}>
        <div className="glass-panel" style={{ padding: "1.5rem", textAlign: "center" }}>
          <h3 style={{ color: "var(--text-secondary)", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Total Registrations</h3>
          <p style={{ fontSize: "2.5rem", fontWeight: "800", color: "var(--text-primary)" }}>{students.length}</p>
        </div>
        <div className="glass-panel" style={{ padding: "1.5rem", textAlign: "center" }}>
          <h3 style={{ color: "var(--text-secondary)", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Pending Action</h3>
          <p style={{ fontSize: "2.5rem", fontWeight: "800", color: pendingCount > 0 ? "var(--warning)" : "var(--text-muted)" }}>{pendingCount}</p>
        </div>
        <div className="glass-panel" style={{ padding: "1.5rem", textAlign: "center" }}>
          <h3 style={{ color: "var(--text-secondary)", fontSize: "0.9rem", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.5rem" }}>Approved Profiles</h3>
          <p style={{ fontSize: "2.5rem", fontWeight: "800", color: "var(--success)" }}>{students.length - pendingCount}</p>
        </div>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type}`} style={{ maxWidth: "800px" }}>
          {message.type === "success" ? (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12Zm13.36-1.814a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.73-5.21Z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z" clipRule="evenodd" />
            </svg>
          )}
          <div>{message.text}</div>
        </div>
      )}

      <div className="glass-panel" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1.5rem" }}>Registry List</h2>
          <button onClick={() => verifySecret(secret)} className="btn btn-primary" style={{ width: "auto", padding: "0.5rem 1rem", fontSize: "0.85rem" }}>
            Reload Registry
          </button>
        </div>

        {students.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-secondary)" }}>
            No registered students found in the database.
          </div>
        ) : (
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Status</th>
                  <th>Registered At</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id}>
                    <td style={{ fontWeight: "600" }}>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.mobile}</td>
                    <td>
                      <span className={`badge badge-${student.status}`}>
                        {student.status}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                      {new Date(student.created_at).toLocaleString()}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      {student.status === "pending" ? (
                        <button
                          onClick={() => handleApprove(student.id)}
                          className="btn btn-success"
                          disabled={actionLoading === student.id}
                        >
                          {actionLoading === student.id ? "Approving..." : "Approve"}
                        </button>
                      ) : (
                        <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginRight: "1rem" }}>None</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
