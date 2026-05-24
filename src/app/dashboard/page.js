"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function Dashboard() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchProviders = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const response = await fetch("/api/providers");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to fetch data");
      setProviders(data.providers);
      setErrorMsg("");
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders(true);
    const interval = setInterval(() => {
      fetchProviders(false);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="container">
      <header className="header">
        <Link href="/" className="logo-link">
          <h1 className="logo">Prowider</h1>
        </Link>
        <nav className="nav-links">
          <Link href="/request-service" className="nav-link">
            Request Service
          </Link>
          <Link href="/dashboard" className="nav-link active">
            Provider Dashboard
          </Link>
          <Link href="/test-tools" className="nav-link">
            Testing Panel
          </Link>
        </nav>
      </header>

      <div style={{ marginBottom: "2.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 className="title-gradient" style={{ fontSize: "2.25rem", marginBottom: "0.25rem" }}>Provider Overview</h2>
          <p style={{ color: "--text-muted", fontSize: "0.95rem" }}>
            Real-time monitoring of lead allocation, quotas, and service lists.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span className="loader" style={{ margin: 0, width: "16px", height: "16px", borderWidth: "1.5px", borderColor: "rgba(255,255,255,0.15)", borderTopColor: "var(--primary)" }}></span>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 500 }}>Live Polling Active (3s)</span>
        </div>
      </div>

      {errorMsg && (
        <div className="alert alert-error">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "200px" }}>
          <span className="loader" style={{ width: "32px", height: "32px", borderWidth: "3px" }}></span>
          <span style={{ fontSize: "1.1rem", fontWeight: 500, color: "var(--text-muted)" }}>Loading Provider Dashboards...</span>
        </div>
      ) : (
        <div className="grid-dashboard">
          {providers.map((p) => {
            const quotaClass = p.remainingQuota > 5 ? "quota-high" : p.remainingQuota > 0 ? "quota-low" : "quota-empty";
            
            return (
              <div key={p.id} className="card provider-card" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                <div className="provider-name">{p.name}</div>
                
                <div className="provider-stat">
                  <span className="provider-stat-label">Leads Received</span>
                  <span className="provider-stat-value" style={{ color: "var(--primary-hover)" }}>{p.leadsReceivedCount}</span>
                </div>
                
                <div className="provider-stat">
                  <span className="provider-stat-label">Remaining Quota</span>
                  <span className={`quota-pill ${quotaClass}`}>{p.remainingQuota} / {p.monthlyQuota}</span>
                </div>

                <div className="leads-list" style={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
                  <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text)", marginBottom: "0.75rem" }}>
                    Assigned Leads ({p.leads.length})
                  </div>
                  
                  {p.leads.length === 0 ? (
                    <div style={{ flexGrow: 1, display: "flex", justifyContent: "center", alignItems: "center", color: "var(--text-muted)", fontSize: "0.8rem", fontStyle: "italic", border: "1px dashed var(--card-border)", borderRadius: "8px", padding: "1.5rem 1rem", textAlign: "center" }}>
                      No leads assigned yet.
                    </div>
                  ) : (
                    <div style={{ flexGrow: 1, maxHeight: "250px", overflowY: "auto", paddingRight: "4px" }}>
                      {p.leads.map((l, index) => {
                        const tagClass = l.serviceId === "service-1" ? "service-1-tag" : l.serviceId === "service-2" ? "service-2-tag" : "service-3-tag";
                        const serviceLabel = l.serviceId === "service-1" ? "S1" : l.serviceId === "service-2" ? "S2" : "S3";
                        
                        return (
                          <div key={index} className="lead-item">
                            <div className="lead-header">
                              <span style={{ color: "#fff" }}>{l.name}</span>
                              <span className={`lead-service-tag ${tagClass}`}>{serviceLabel}</span>
                            </div>
                            <div className="lead-detail">📞 {l.phone}</div>
                            <div className="lead-detail">📍 {l.city}</div>
                            <div className="lead-detail" style={{ borderTop: "1px solid rgba(255,255,255,0.03)", marginTop: "0.4rem", paddingTop: "0.4rem", color: "rgba(255,255,255,0.5)" }}>
                              {l.description}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
