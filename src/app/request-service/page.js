"use client";

import { useState } from "react";
import Link from "next/link";

export default function RequestService() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    city: "",
    serviceId: "service-1",
    description: ""
  });

  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessData(null);

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit request");
      }

      setSuccessData(data);
      setFormData({
        name: "",
        phone: "",
        city: "",
        serviceId: "service-1",
        description: ""
      });
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <Link href="/" className="logo-link">
          <h1 className="logo">Prowider</h1>
        </Link>
        <nav className="nav-links">
          <Link href="/request-service" className="nav-link active">
            Request Service
          </Link>
          <Link href="/dashboard" className="nav-link">
            Provider Dashboard
          </Link>
          <Link href="/test-tools" className="nav-link">
            Testing Panel
          </Link>
        </nav>
      </header>

      <div style={{ maxWidth: "600px", margin: "0 auto" }}>
        <div className="card">
          <h2 className="title-gradient" style={{ fontSize: "2rem" }}>Submit Service Request</h2>
          <p className="subtitle" style={{ marginBottom: "1.5rem" }}>
            Submit your inquiry to automatically connect with top service providers.
          </p>

          {errorMsg && (
            <div className="alert alert-error">
              {errorMsg}
            </div>
          )}

          {successData && (
            <div className="alert alert-success" style={{ marginBottom: "2rem" }}>
              <p style={{ fontWeight: 700, marginBottom: "0.5rem" }}>✓ Inquiry Submitted Successfully!</p>
              <p style={{ fontSize: "0.9rem", color: "#a7f3d0", marginBottom: "0.5rem" }}>
                Lead registered for <strong>{successData.lead.name}</strong> ({successData.lead.phone})
              </p>
              <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: "6px", padding: "0.75rem", marginTop: "0.75rem" }}>
                <p style={{ fontSize: "0.85rem", fontWeight: 600, color: "#fff", marginBottom: "0.25rem" }}>Assigned Providers (Exactly 3):</p>
                <ul style={{ listStyleType: "none", paddingLeft: 0 }}>
                  {successData.assignedProviders.map((p) => (
                    <li key={p.id} style={{ fontSize: "0.8rem", color: "#d1fae5", padding: "0.1rem 0" }}>
                      • {p.name} (Remaining Quota: {p.remainingQuota})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="name">Full Name</label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-control"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="phone">Phone Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                className="form-control"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="9999999999"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="city">City</label>
              <input
                type="text"
                id="city"
                name="city"
                className="form-control"
                required
                value={formData.city}
                onChange={handleChange}
                placeholder="New York"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="serviceId">Service Type</label>
              <select
                id="serviceId"
                name="serviceId"
                className="form-control"
                value={formData.serviceId}
                onChange={handleChange}
              >
                <option value="service-1">Service 1 (Mandatory P1)</option>
                <option value="service-2">Service 2 (Mandatory P5)</option>
                <option value="service-3">Service 3 (Mandatory P1 & P4)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="description">Requirement Description</label>
              <textarea
                id="description"
                name="description"
                className="form-control"
                required
                value={formData.description}
                onChange={handleChange}
                placeholder="Please describe your requirements in detail..."
              />
            </div>

            <button
              type="submit"
              className={`btn btn-primary ${loading ? "btn-disabled" : ""}`}
              style={{ width: "100%", marginTop: "1rem" }}
              disabled={loading}
            >
              {loading && <span className="loader"></span>}
              {loading ? "Allocating Providers..." : "Submit Inquiry"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
