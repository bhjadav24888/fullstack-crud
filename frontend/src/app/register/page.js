"use client";

import { useState } from "react";
import Link from "next/link";

export default function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8787";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ type: "", text: "" });

    // Client-side validations
    if (!formData.name.trim() || !formData.email.trim() || !formData.mobile.trim()) {
      setMessage({ type: "error", text: "All fields are required." });
      setSubmitting(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setMessage({ type: "error", text: "Please enter a valid email address." });
      setSubmitting(false);
      return;
    }

    const mobileRegex = /^[+]?[0-9\s-]{7,15}$/;
    if (!mobileRegex.test(formData.mobile.trim())) {
      setMessage({ type: "error", text: "Please enter a valid mobile number." });
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/students/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to register student.");
      }

      setMessage({
        type: "success",
        text: data.message || "Registration successful! Pending administrator approval.",
      });
      // Clear form
      setFormData({ name: "", email: "", mobile: "" });
    } catch (err) {
      setMessage({
        type: "error",
        text: err.message || "An unexpected error occurred during registration.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in flex-center" style={{ minHeight: "80vh", flexDirection: "column" }}>
      <div className="glass-panel" style={{ width: "100%", maxWidth: "500px", textAlign: "center" }}>
        <h2 style={{ fontSize: "2rem", marginBottom: "0.5rem", background: "linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Student Registration
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginBottom: "2rem" }}>
          Fill in the details below to register. Admin approval is required to display your profile in the public directory.
        </p>

        {message.text && (
          <div className={`alert alert-${message.type}`}>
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

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              className="form-input"
              placeholder="e.g., John Doe"
              value={formData.name}
              onChange={handleChange}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-input"
              placeholder="e.g., john@example.com"
              value={formData.email}
              onChange={handleChange}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="mobile">Mobile Number</label>
            <input
              type="tel"
              id="mobile"
              name="mobile"
              className="form-input"
              placeholder="e.g., +1 234 567 890"
              value={formData.mobile}
              onChange={handleChange}
              disabled={submitting}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: "1.5rem" }} disabled={submitting}>
            {submitting ? "Submitting Registration..." : "Register Now"}
          </button>
        </form>

        <div style={{ marginTop: "2rem", borderTop: "1px solid var(--card-border)", paddingTop: "1.5rem" }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Already registered? Check the{" "}
            <Link href="/" style={{ color: "var(--primary)", fontWeight: "600" }}>
              Directory
            </Link>{" "}
            or visit the{" "}
            <Link href="/admin" style={{ color: "var(--primary)", fontWeight: "600" }}>
              Admin Panel
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
