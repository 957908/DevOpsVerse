import React, { useState } from "react";
import { ShieldCheck, ShieldAlert, AlertTriangle, ArrowRight, Eye, ShieldCheck as Verified, Play, CheckCircle2 } from "lucide-react";

export default function DevSecOpsScanner({ onXpGain, completedChallenges }) {
  const [scanType, setScanType] = useState("image"); // image, secrets, sonar
  const [scanState, setScanState] = useState("idle"); // idle, scanning, complete
  const [vulns, setVulns] = useState([]);
  const [summary, setSummary] = useState(null);

  const triggerScan = () => {
    setScanState("scanning");
    setTimeout(() => {
      setScanState("complete");

      if (scanType === "image") {
        setVulns([
          { id: "CVE-2023-38545", severity: "HIGH", library: "curl", version: "7.88.1", fix: "Upgrade curl to version 8.4.0 or above" },
          { id: "CVE-2023-44487", severity: "CRITICAL", library: "http2", version: "1.21.0", fix: "Disable HTTP/2 rapid reset stream configuration, update runtime packages" },
          { id: "CVE-2023-29406", severity: "MEDIUM", library: "go-runtime", version: "1.20.4", fix: "Update base image from debian-bullseye to alpine-latest" }
        ]);
        setSummary({ score: "C- Grade", count: 3, level: "warn" });
      } else if (scanType === "secrets") {
        setVulns([
          { id: "AWS-KEY-01", severity: "CRITICAL", library: "config.py", version: "line 12", fix: "Remove AWS_SECRET_ACCESS_KEY from git history, roll key credentials, and load via environment variable" },
          { id: "DB-PASS-02", severity: "HIGH", library: "database.js", version: "line 4", fix: "Load database password secret using AWS Secrets Manager or HashiCorp Vault API" }
        ]);
        setSummary({ score: "FAIL", count: 2, level: "fail" });
      } else {
        setVulns([
          { id: "SQ-BUG-01", severity: "MEDIUM", library: "auth.js", version: "line 84", fix: "Use secure crypto algorithms. MD5 hashing detected for user password comparison." },
          { id: "SQ-CODE-SMELL", severity: "LOW", library: "payment.js", version: "line 103", fix: "Refactor redundant nested if blocks. Cognitive complexity is too high (16 > 10)." }
        ]);
        setSummary({ score: "PASSED (Quality Gate)", count: 2, level: "pass" });
      }

      if (!completedChallenges.includes("secops_scan")) {
        onXpGain(40, "secops_scan", "Security Advocate");
      }
    }, 1800);
  };

  const handleTypeChange = (type) => {
    setScanType(type);
    setScanState("idle");
    setVulns([]);
    setSummary(null);
  };

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>DevSecOps & Scanning</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Implement security scanning in your deployment pipeline. Scan container layers for vulnerabilities (Trivy), audit source code for secrets leakage, and check code smell indicators (SonarQube).
      </p>

      <div style={styles.grid}>
        {/* Left Side: Scan configurations */}
        <div className="glass-panel" style={styles.scanPanel}>
          <h3 style={styles.panelTitle}>
            <ShieldCheck size={18} color="var(--primary)" />
            <span>Select Security Audit Target</span>
          </h3>

          <div style={styles.selectorGroup}>
            <button 
              onClick={() => handleTypeChange("image")} 
              style={{ ...styles.selectTab, borderColor: scanType === "image" ? "var(--primary)" : "var(--border-color)" }}
            >
              <span>Trivy Image Scan</span>
            </button>
            <button 
              onClick={() => handleTypeChange("secrets")} 
              style={{ ...styles.selectTab, borderColor: scanType === "secrets" ? "var(--primary)" : "var(--border-color)" }}
            >
              <span>Secrets Leakage Check</span>
            </button>
            <button 
              onClick={() => handleTypeChange("sonar")} 
              style={{ ...styles.selectTab, borderColor: scanType === "sonar" ? "var(--primary)" : "var(--border-color)" }}
            >
              <span>SonarQube Code Smell</span>
            </button>
          </div>

          <div style={styles.descBox}>
            {scanType === "image" && "Trivy checks OS dependencies, packages, and image layers against public CVE dictionaries."}
            {scanType === "secrets" && "Secrets auditor parses application configuration files for hardcoded passwords, tokens, or API credentials."}
            {scanType === "sonar" && "SonarQube checks static source files for security code smells, runtime bugs, and quality gates."}
          </div>

          <button 
            onClick={triggerScan} 
            disabled={scanState === "scanning"}
            style={styles.scanBtn}
          >
            {scanState === "scanning" ? "Initializing Scanner Engine..." : "Run Security Scan"}
          </button>
        </div>

        {/* Right Side: Scanner stdout & vulnerabilities report */}
        <div className="glass-panel" style={styles.resultsPanel}>
          <h3 style={styles.panelTitle}>
            <ShieldAlert size={18} color="var(--secondary)" />
            <span>Vulnerability Assessment Report</span>
          </h3>

          {scanState === "idle" && (
            <div style={styles.emptyState}>
              <ShieldCheck size={40} color="var(--text-muted)" />
              <span style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "12px" }}>Select scanner and click 'Run Security Scan' to execute audit logs.</span>
            </div>
          )}

          {scanState === "scanning" && (
            <div style={styles.scanningState}>
              <Play size={20} className="animate-spin" color="var(--primary)" />
              <span>Scanning directories, hashing file signatures, checking CVE databases...</span>
            </div>
          )}

          {scanState === "complete" && (
            <div style={styles.reportBox}>
              {/* Summary Banner */}
              <div style={{ 
                ...styles.summaryBanner,
                borderColor: summary.level === "fail" ? "var(--danger)" : summary.level === "warn" ? "var(--warning)" : "var(--success)",
                background: summary.level === "fail" ? "rgba(239, 68, 68, 0.05)" : summary.level === "warn" ? "rgba(251, 191, 36, 0.05)" : "rgba(52, 211, 153, 0.05)"
              }}>
                <div>
                  <span style={styles.summaryLabel}>Audit Grade:</span>
                  <span style={{ ...styles.summaryVal, color: summary.level === "fail" ? "var(--danger)" : summary.level === "warn" ? "var(--warning)" : "var(--success)" }}>
                    {summary.score}
                  </span>
                </div>
                <div>
                  <span style={styles.summaryLabel}>Total Violations:</span>
                  <span style={styles.summaryVal}>{summary.count}</span>
                </div>
              </div>

              {/* Vuln Lists */}
              <div style={styles.vulnList}>
                {vulns.map(v => (
                  <div key={v.id} style={styles.vulnItem}>
                    <div style={styles.vulnMeta}>
                      <span style={{ 
                        ...styles.severityBadge, 
                        backgroundColor: v.severity === "CRITICAL" ? "var(--danger)" : v.severity === "HIGH" ? "var(--warning)" : "var(--accent)"
                      }}>
                        {v.severity}
                      </span>
                      <strong style={styles.vulnId}>{v.id}</strong>
                      <span style={styles.vulnLib}>Target: {v.library} ({v.version})</span>
                    </div>
                    <div style={styles.vulnFix}>
                      <strong>Resolution:</strong> {v.fix}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1.5fr",
    gap: "24px",
    alignItems: "stretch"
  },
  scanPanel: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "18px"
  },
  panelTitle: {
    fontSize: "18px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "10px",
    marginBottom: "8px"
  },
  selectorGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  selectTab: {
    background: "rgba(255,255,255,0.02)",
    border: "1px solid",
    borderRadius: "8px",
    padding: "12px",
    color: "var(--text-primary)",
    cursor: "pointer",
    textAlign: "left",
    fontWeight: "700",
    fontSize: "13px",
    transition: "all 0.2s"
  },
  descBox: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    lineHeight: "1.5",
    background: "rgba(10, 15, 30, 0.4)",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid var(--border-color)"
  },
  scanBtn: {
    background: "var(--primary-dark)",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "13px",
    boxShadow: "0 4px 10px var(--primary-glow)"
  },
  resultsPanel: {
    padding: "24px",
    display: "flex",
    flexDirection: "column"
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    height: "260px"
  },
  scanningState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    height: "260px",
    fontSize: "12px",
    color: "var(--accent)",
    textAlign: "center",
    gap: "12px"
  },
  reportBox: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    marginTop: "10px"
  },
  summaryBanner: {
    border: "1px solid",
    borderRadius: "10px",
    padding: "12px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  summaryLabel: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    marginRight: "6px"
  },
  summaryVal: {
    fontSize: "13px",
    fontWeight: "700"
  },
  vulnList: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    maxHeight: "220px",
    overflowY: "auto",
    paddingRight: "4px"
  },
  vulnItem: {
    background: "rgba(255,255,255,0.01)",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    padding: "10px 14px",
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  vulnMeta: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap"
  },
  severityBadge: {
    fontSize: "9px",
    fontWeight: "700",
    color: "white",
    padding: "2px 6px",
    borderRadius: "4px"
  },
  vulnId: {
    fontSize: "12px",
    color: "var(--text-primary)"
  },
  vulnLib: {
    fontSize: "10px",
    color: "var(--text-muted)"
  },
  vulnFix: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    borderTop: "1px solid rgba(255,255,255,0.02)",
    paddingTop: "6px"
  }
};
