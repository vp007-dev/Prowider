import Link from "next/link";

export default function Home() {
  return (
    <div className="container">
      <header className="header">
        <h1 className="logo">Prowider</h1>
        <nav className="nav-links">
          <Link href="/request-service" className="nav-link">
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

      <main style={{ marginTop: "3rem", textAlign: "center" }}>
        <h2 className="title-gradient" style={{ fontSize: "3.5rem", lineHeight: 1.2, letterSpacing: "-1px", marginBottom: "1.5rem" }}>
          Mini Lead Distribution System
        </h2>
        <p className="subtitle" style={{ maxWidth: "700px", margin: "0 auto 3.5rem auto", fontSize: "1.2rem", lineHeight: 1.6 }}>
          An engineering-focused, high-performance, real-time lead routing and fair round-robin allocation engine built with Next.js and MongoDB.
        </p>

        <div className="home-grid">
          <div className="card home-card">
            <div>
              <h3>Public Customer Form</h3>
              <p>
                Submit service inquiries dynamically routed to exactly 3 eligible providers based on system allocation rules. Includes database-level deduplication.
              </p>
            </div>
            <Link href="/request-service" className="btn btn-primary" style={{ width: "100%" }}>
              Open Customer Form
            </Link>
          </div>

          <div className="card home-card">
            <div>
              <h3>Provider Dashboard</h3>
              <p>
                Live dashboard for all 8 providers showcasing remaining monthly lead quotas, received counts, and assigned list details with active real-time short polling updates.
              </p>
            </div>
            <Link href="/dashboard" className="btn btn-primary" style={{ width: "100%" }}>
              Open Dashboard
            </Link>
          </div>

          <div className="card home-card">
            <div>
              <h3>Testing & Webhook Panel</h3>
              <p>
                Simulate payment gateway webhook confirmations with strict idempotency validation and instantly generate 10 concurrent requests to test database consistency.
              </p>
            </div>
            <Link href="/test-tools" className="btn btn-primary" style={{ width: "100%" }}>
              Open Testing Panel
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
