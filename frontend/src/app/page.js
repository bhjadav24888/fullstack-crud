"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function Home() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8787";

  const fetchStudents = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_URL}/api/students`);
      if (!res.ok) {
        throw new Error("Failed to fetch students from server.");
      }
      const data = await res.json();
      setStudents(data);
    } catch (err) {
      setError(err.message || "Something went wrong while loading student data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(
    (student) =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.mobile.includes(searchTerm)
  );

  return (
    <div className="animate-fade-in" style={{ textAlign: "center" }}>
      <header style={{ marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "2.8rem", marginBottom: "0.5rem", background: "linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Approved Student Directory
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem", maxWidth: "600px", margin: "0 auto" }}>
          Browse verified and approved student profiles registered in our portal.
        </p>
      </header>

      <div className="glass-panel" style={{ maxWidth: "600px", margin: "0 auto 3rem auto", padding: "1.5rem" }}>
        <div style={{ display: "flex", gap: "1rem" }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search students by name, email, or mobile..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={fetchStudents} className="btn btn-primary" style={{ width: "auto", whiteSpace: "nowrap" }}>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex-center" style={{ minHeight: "200px", flexDirection: "column", gap: "1rem" }}>
          <div style={{
            width: "40px",
            height: "40px",
            border: "3px solid rgba(99, 102, 241, 0.2)",
            borderTop: "3px solid var(--primary)",
            borderRadius: "50%",
            animation: "spin 1s linear infinite"
          }}></div>
          <p style={{ color: "var(--text-secondary)" }}>Loading student registry...</p>
          <style jsx global>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      ) : error ? (
        <div className="alert alert-error" style={{ maxWidth: "600px", margin: "0 auto" }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z" clipRule="evenodd" />
          </svg>
          <div>
            <strong>Error:</strong> {error}
          </div>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="glass-panel" style={{ maxWidth: "600px", margin: "0 auto", padding: "3rem 2rem" }}>
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="48" height="48" style={{ color: "var(--text-muted)", marginBottom: "1rem" }}>
            <path d="M11.644 1.44a.75.75 0 0 1 .712 0l7.75 4.15a.75.75 0 0 1 .414.664v11.493a.75.75 0 0 1-.414.664l-7.75 4.15a.75.75 0 0 1-.712 0l-7.75-4.15A.75.75 0 0 1 3.5 17.747V6.254a.75.75 0 0 1 .414-.665l7.73-4.15ZM4.75 6.84v10.367l6.5 3.48V10.32L4.75 6.84Zm14.5 0-6.5 3.48v10.367l6.5-3.48V6.84Z" />
          </svg>
          <h3 style={{ marginBottom: "0.5rem" }}>No Students Found</h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
            {searchTerm ? "No approved students match your search criteria." : "There are currently no approved students to display."}
          </p>
          {!searchTerm && (
            <Link href="/register" className="btn btn-primary" style={{ width: "auto" }}>
              Be the First to Register
            </Link>
          )}
        </div>
      ) : (
        <div>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem", textAlign: "left" }}>
            Showing {filteredStudents.length} of {students.length} approved student{students.length !== 1 ? 's' : ''}
          </p>
          <div className="student-grid">
            {filteredStudents.map((student) => (
              <div key={student.id} className="student-card">
                <div className="student-info" style={{ textAlign: "left" }}>
                  <div className="student-name">{student.name}</div>
                  
                  <div className="student-detail" style={{ marginTop: "0.5rem" }}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                      <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                    </svg>
                    <span>{student.email}</span>
                  </div>

                  <div className="student-detail">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                      <path fillRule="evenodd" d="M1.5 4.5a3 3 0 0 1 3-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 0 1-.694 1.955L6.3 10.707A15.932 15.932 0 0 0 13.293 17.7l1.42-1.802a1.875 1.875 0 0 1 1.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 0 1-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5Z" clipRule="evenodd" />
                    </svg>
                    <span>{student.mobile}</span>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="badge badge-approved">Approved</span>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    Joined {new Date(student.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
