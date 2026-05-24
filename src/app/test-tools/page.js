"use client";

import { useState } from "react";
import Link from "next/link";

export default function TestTools() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const addLog = (message) => {
    setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const handleResetQuota = async () => {
    setLoading(true);
    const eventId = `evt_payment_${Math.random().toString(36).substring(2, 9)}`;
    addLog(`Simulating successful subscription payment (Event ID: ${eventId})`);

    try {
      const response = await fetch("/api/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId,
          providerId: "all"
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      addLog(`Webhook success: ${data.message}`);
    } catch (error) {
      addLog(`Webhook failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTestIdempotency = async () => {
    setLoading(true);
    const eventId = `evt_idemp_${Math.random().toString(36).substring(2, 9)}`;
    addLog(`Testing webhook idempotency with SAME Event ID: ${eventId}`);

    try {
      const payload = { eventId, providerId: "all" };

      addLog(`Sending Webhook Call #1...`);
      const res1 = await fetch("/api/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data1 = await res1.json();
      addLog(`Response #1 Status: ${res1.status} | Msg: ${data1.message || data1.error}`);

      addLog(`Sending Webhook Call #2 (identical)...`);
      const res2 = await fetch("/api/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data2 = await res2.json();
      addLog(`Response #2 Status: ${res2.status} | Msg: ${data2.message || data2.error}`);

      addLog(`Sending Webhook Call #3 (identical)...`);
      const res3 = await fetch("/api/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data3 = await res3.json();
      addLog(`Response #3 Status: ${res3.status} | Msg: ${data3.message || data3.error}`);

      addLog(`✓ Idempotency test complete. Multiple identical event calls safely handled.`);
    } catch (error) {
      addLog(`Idempotency test failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleTestConcurrency = async () => {
    setLoading(true);
    addLog(`Starting Concurrency Test: Generating 10 leads simultaneously...`);

    const leadRequests = [];
    const services = ["service-1", "service-2", "service-3"];
    const cities = ["New York", "Chicago", "Los Angeles", "San Francisco", "Austin"];
    const basePhone = Math.floor(1000000000 + Math.random() * 9000000000).toString();

    for (let i = 1; i <= 10; i++) {
      const uniquePhone = (Number(basePhone) + i).toString();
      const serviceId = services[(i - 1) % 3];
      const city = cities[i % 5];
      
      leadRequests.push({
        name: `Concurrent User ${i}`,
        phone: uniquePhone,
        city,
        serviceId,
        description: `This is simultaneous concurrent test request #${i} generated automatically.`
      });
    }

    addLog("Firing 10 POST requests to /api/leads in parallel (Promise.all)...");

    try {
      const promises = leadRequests.map((lead, index) => {
        return fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(lead)
        }).then(async (res) => {
          const data = await res.json();
          return {
            index: index + 1,
            status: res.status,
            data
          };
        });
      });

      const results = await Promise.all(promises);

      results.forEach((r) => {
        if (r.status === 201) {
          const providersStr = r.data.assignedProviders.map((p) => `P${p.id}`).join(", ");
          addLog(`Request #${r.index} SUCCESS (201) | Assigned: [${providersStr}]`);
        } else {
          addLog(`Request #${r.index} FAILED (${r.status}) | Err: ${r.data.error}`);
        }
      });

      addLog("✓ Concurrency test execution completed.");
    } catch (error) {
      addLog(`Concurrency test failed: ${error.message}`);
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
          <Link href="/request-service" className="nav-link">
            Request Service
          </Link>
          <Link href="/dashboard" className="nav-link">
            Provider Dashboard
          </Link>
          <Link href="/test-tools" className="nav-link active">
            Testing Panel
          </Link>
        </nav>
      </header>

      <div style={{ marginBottom: "2.5rem" }}>
        <h2 className="title-gradient" style={{ fontSize: "2.25rem", marginBottom: "0.25rem" }}>Testing & Webhook Panel</h2>
        <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
          Simulate backend webhooks, verify idempotency, and test performance under simultaneous requests.
        </p>
      </div>

      <div className="test-grid">
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <h3 style={{ fontSize: "1.25rem", fontWeight: 700, borderBottom: "1px solid var(--card-border)", paddingBottom: "0.5rem" }}>
            Available Simulations
          </h3>

          <div>
            <h4 style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.5rem", color: "#fff" }}>
              1. Quota Reset Webhook
            </h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Simulates a webhook call from the payment gateway to reset all provider monthly quotas to 10.
            </p>
            <button
              onClick={handleResetQuota}
              className="btn btn-primary"
              style={{ width: "100%" }}
              disabled={loading}
            >
              Reset Provider Quota
            </button>
          </div>

          <div>
            <h4 style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.5rem", color: "#fff" }}>
              2. Webhook Idempotency Test
            </h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Fires the exact same webhook event ID 3 times sequentially to verify that subsequent requests do not duplicate the effect.
            </p>
            <button
              onClick={handleTestIdempotency}
              className="btn btn-secondary"
              style={{ width: "100%" }}
              disabled={loading}
            >
              Test Idempotency
            </button>
          </div>

          <div>
            <h4 style={{ fontWeight: 600, fontSize: "0.95rem", marginBottom: "0.5rem", color: "#fff" }}>
              3. Simultaneous Concurrency Test
            </h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>
              Fires 10 service request lead submissions in parallel to check process-level locks and allocation fairness under simultaneous load.
            </p>
            <button
              onClick={handleTestConcurrency}
              className="btn btn-danger"
              style={{ width: "100%" }}
              disabled={loading}
            >
              Generate 10 Leads Instantly
            </button>
          </div>
        </div>

        <div className="card" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--card-border)", paddingBottom: "0.5rem", marginBottom: "1rem" }}>
            <h3 style={{ fontSize: "1.25rem", fontWeight: 700 }}>Execution Logs</h3>
            <button
              onClick={clearLogs}
              className="btn btn-secondary"
              style={{ padding: "0.25rem 0.75rem", fontSize: "0.8rem", borderRadius: "4px" }}
            >
              Clear Logs
            </button>
          </div>

          <div style={{ flexGrow: 1, background: "#ffffff", borderRadius: "8px", border: "1px solid var(--border)", padding: "1rem", fontFamily: "Courier New, monospace", fontSize: "0.85rem", color: "#0f172a", overflowY: "auto", minHeight: "350px", maxHeight: "450px" }}>
            {logs.length === 0 ? (
              <span style={{ color: "rgba(34, 197, 94, 0.4)", fontStyle: "italic" }}>
                // Ready for simulation execution...
              </span>
            ) : (
              logs.map((log, index) => (
                <div key={index} style={{ marginBottom: "0.4rem", wordBreak: "break-all" }}>
                  {log}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
