import { useState } from "react";

type AgentResponse = {
  plan: string;
  fileTree: string;
  ciCd: string;
  sampleCode: string;
};

export default function Home() {
  const [goal, setGoal] = useState(
    "health-actions-api — track screenings and follow-up actions for health plan members"
  );
  const [stack, setStack] = useState(
    "Node.js + Express + TypeScript, Docker, GitHub Actions"
  );

  const [loading, setLoading] = useState(false);
  const [agentResult, setAgentResult] = useState<AgentResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ---------------------------
  // Call the mock agent (text plan)
  // ---------------------------
  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAgentResult(null);
    setLoading(true);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, stack }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Request failed");
      }

      const data = (await res.json()) as AgentResponse;
      setAgentResult(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------
  // Download ZIP (actual scaffold)
  // ---------------------------
  const handleDownloadZip = async () => {
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal }),
      });
  
      // read short slug from header
      const slug = res.headers.get("X-Service-Slug") || "service-api";
  
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
  
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slug}-scaffold.zip`;   // short, clean file name
      link.click();
    } catch (err: any) {
      alert("Failed to generate ZIP scaffold: " + err.message);
    }
  };
  
  return (
    <main
      style={{
        fontFamily: "system-ui, sans-serif",
        minHeight: "100vh",
        background: "#0f172a",
        color: "#e5e7eb",
        padding: "2rem",
      }}
    >
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        {/* Header */}
        <header style={{ marginBottom: "2rem" }}>
          <h1
            style={{
              fontSize: "2.6rem",
              fontWeight: 700,
              marginBottom: "0.25rem",
            }}
          >
            Service Architect AI (Mocked Agent + Real Generator)
          </h1>
          <p style={{ color: "#9ca3af", fontSize: "1rem" }}>
            A live demo showing AI-style architectural reasoning plus a real
            platform-engineering scaffold generator.
          </p>
        </header>

        <section
          style={{
            display: "grid",
            gap: "2rem",
            gridTemplateColumns: "1fr 2fr",
            alignItems: "flex-start",
          }}
        >
          {/* LEFT PANEL — INPUT FORM */}
          <div
            style={{
              background: "#1e293b",
              borderRadius: 12,
              padding: "1.25rem",
              border: "1px solid #334155",
            }}
          >
            <h2
              style={{
                fontSize: "1.1rem",
                fontWeight: 600,
                marginBottom: "1rem",
              }}
            >
              Describe your service
            </h2>

            <form onSubmit={handleGeneratePlan} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {/* Goal */}
              <label style={{ fontSize: "0.9rem", color: "#cbd5e1" }}>
                Service goal
                <textarea
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  rows={3}
                  style={{
                    width: "100%",
                    marginTop: "0.25rem",
                    padding: "0.6rem",
                    background: "#0f172a",
                    border: "1px solid #475569",
                    borderRadius: 8,
                    color: "#e5e7eb",
                    resize: "vertical",
                  }}
                />
              </label>

              {/* Stack */}
              <label style={{ fontSize: "0.9rem", color: "#cbd5e1" }}>
                Preferred stack (optional)
                <textarea
                  value={stack}
                  onChange={(e) => setStack(e.target.value)}
                  rows={2}
                  style={{
                    width: "100%",
                    marginTop: "0.25rem",
                    padding: "0.6rem",
                    background: "#0f172a",
                    border: "1px solid #475569",
                    borderRadius: 8,
                    color: "#e5e7eb",
                    resize: "vertical",
                  }}
                />
              </label>

              {/* Buttons */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: 8,
                  border: "none",
                  background: loading ? "#4b5563" : "#22c55e",
                  color: "#0f172a",
                  fontWeight: 600,
                  cursor: loading ? "default" : "pointer",
                }}
              >
                {loading ? "Analyzing..." : "Generate Architecture Plan"}
              </button>

              <button
                type="button"
                onClick={handleDownloadZip}
                style={{
                  padding: "0.6rem 1rem",
                  borderRadius: 8,
                  border: "1px solid #22c55e",
                  background: "transparent",
                  color: "#22c55e",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Download Project Scaffold (ZIP)
              </button>
            </form>

            {error && (
              <p style={{ marginTop: "1rem", color: "#fca5a5" }}>{error}</p>
            )}
          </div>

          {/* RIGHT PANEL — AGENT OUTPUT */}
          <div
            style={{
              background: "#1e293b",
              borderRadius: 12,
              padding: "1.25rem",
              border: "1px solid #334155",
              minHeight: "300px",
            }}
          >
            {!agentResult ? (
              <p style={{ color: "#94a3b8" }}>
                Enter a service goal and click "Generate Architecture Plan" to
                see the mock AI output.  
                Then download a real scaffold ZIP to demonstrate practical
                platform-engineering automation.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                {/* Architecture Plan */}
                <section>
                  <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>🧠 Architecture Plan</h3>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      fontSize: "0.85rem",
                      background: "#0f172a",
                      borderRadius: 8,
                      padding: "0.75rem",
                      marginTop: "0.4rem",
                    }}
                  >
                    {agentResult.plan}
                  </pre>
                </section>

                {/* File Tree */}
                <section>
                  <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>📁 File & Folder Structure</h3>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      fontSize: "0.85rem",
                      background: "#0f172a",
                      borderRadius: 8,
                      padding: "0.75rem",
                      marginTop: "0.4rem",
                    }}
                  >
                    {agentResult.fileTree}
                  </pre>
                </section>

                {/* CI/CD */}
                <section>
                  <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>🚦 CI/CD Workflow</h3>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      fontSize: "0.8rem",
                      background: "#0f172a",
                      borderRadius: 8,
                      padding: "0.75rem",
                      marginTop: "0.4rem",
                    }}
                  >
                    {agentResult.ciCd}
                  </pre>
                </section>

                {/* Sample Code */}
                <section>
                  <h3 style={{ fontSize: "1rem", fontWeight: 600 }}>🧩 Sample Code</h3>
                  <pre
                    style={{
                      whiteSpace: "pre-wrap",
                      fontSize: "0.8rem",
                      background: "#0f172a",
                      borderRadius: 8,
                      padding: "0.75rem",
                      marginTop: "0.4rem",
                    }}
                  >
                    {agentResult.sampleCode}
                  </pre>
                </section>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
