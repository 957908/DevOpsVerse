import React, { useState, useEffect } from "react";
import { Play, CheckCircle2, XCircle, RefreshCw, Send, Terminal, Loader2 } from "lucide-react";

const PIPELINE_STAGES = [
  { id: "git", label: "Git Push", logs: ["Checking commits...", "Local repository matches remote main.", "Web hook triggered: http://jenkins:8080/github-webhook"] },
  { id: "checkout", label: "Code Checkout", logs: ["Fetching remote tracking branches...", "Checking out branch main...", "HEAD is now at commit 83a21b4"] },
  { id: "test", label: "Automated Tests", logs: ["Running npm run test...", "✓ Unit tests passed (45/45)", "✓ Integration tests passed (12/12)", "SonarQube quality gate: PASSED"] },
  { id: "build", label: "Docker Build", logs: ["Building docker image web-app:latest...", "Step 1/7 : FROM node:18-alpine", "Step 7/7 : CMD npm start", "Successfully tagged web-app:latest"] },
  { id: "push", label: "Registry Push", logs: ["Logging into Docker Hub...", "Pushing image web-app:latest to hub...", "Digest: sha256:d8c9a3b2...", "Status: Pushed"] },
  { id: "deploy", label: "Deploy to K8s", logs: ["Applying kubectl deployment manifests...", "Deployment 'web-app' updated.", "ReplicaSet scaled. Recreating pods...", "Service exposed. Status: Active"] },
  { id: "slack", label: "Notification", logs: ["Formulating status report...", "Slack message sent to channel #ops-alerts", "Email digest delivered to administrator."] }
];

export default function PipelineAnimator({ onXpGain, completedChallenges }) {
  const [pipelineState, setPipelineState] = useState("idle"); // idle, running, success, failed
  const [activeStageIdx, setActiveStageIdx] = useState(-1);
  const [currentLogs, setCurrentLogs] = useState([]);
  const [buildType, setBuildType] = useState("success"); // success, test_fail

  const triggerPipeline = () => {
    setPipelineState("running");
    setActiveStageIdx(0);
    setCurrentLogs(PIPELINE_STAGES[0].logs);
  };

  useEffect(() => {
    if (pipelineState !== "running") return;

    const timer = setTimeout(() => {
      const nextIdx = activeStageIdx + 1;
      
      // Check for failure condition
      if (buildType === "test_fail" && nextIdx === 2) {
        setPipelineState("failed");
        setCurrentLogs([
          "Running npm run test...",
          "✗ test_payment_gateway() failed: Timeout connecting to mock provider.",
          "✗ Unit tests failed (44/45)",
          "Pipeline aborted. Build status: FAILURE"
        ]);
        return;
      }

      if (nextIdx < PIPELINE_STAGES.length) {
        setActiveStageIdx(nextIdx);
        // Concatenate logs
        setCurrentLogs(prev => [...PIPELINE_STAGES[nextIdx].logs, ...prev]);
      } else {
        setPipelineState("success");
        setActiveStageIdx(-1);
        if (!completedChallenges.includes("pipeline_success")) {
          onXpGain(50, "pipeline_success", "CI/CD Engineer");
        }
      }
    }, 2200);

    return () => clearTimeout(timer);
  }, [activeStageIdx, pipelineState, buildType]);

  const resetPipeline = () => {
    setPipelineState("idle");
    setActiveStageIdx(-1);
    setCurrentLogs([]);
  };

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>CI/CD Pipeline Animator</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Simulate a modern continuous integration and delivery pipeline. Commit code, trigger build scripts, execute test cases, compile Docker layers, and auto-deploy configurations.
      </p>

      <div style={styles.grid}>
        {/* Left Side: Pipeline Flow Visualizer */}
        <div className="glass-panel" style={styles.flowPanel}>
          <div style={styles.flowHeader}>
            <h3 style={{ fontSize: "16px" }}>Pipeline Architecture</h3>
            <div style={styles.selector}>
              <label style={styles.selectLabel}>Build Config:</label>
              <select 
                value={buildType} 
                onChange={(e) => setBuildType(e.target.value)} 
                disabled={pipelineState === "running"}
                style={styles.select}
              >
                <option value="success">Standard Build (Success)</option>
                <option value="test_fail">Buggy Build (Test Failure)</option>
              </select>
            </div>
          </div>

          {/* Pipeline Nodes */}
          <div style={styles.nodeColumn}>
            {PIPELINE_STAGES.map((stage, idx) => {
              const isActive = activeStageIdx === idx && pipelineState === "running";
              const isDone = (activeStageIdx > idx && pipelineState === "running") || pipelineState === "success";
              const isFailed = pipelineState === "failed" && idx === 2; // Failed at test stage
              
              let nodeColor = "var(--border-color)";
              let icon = <span style={styles.numIcon}>{idx + 1}</span>;

              if (isActive) {
                nodeColor = "var(--primary)";
                icon = <Loader2 size={16} className="animate-spin" color="var(--primary)" />;
              } else if (isDone) {
                nodeColor = "var(--success)";
                icon = <CheckCircle2 size={18} color="var(--success)" />;
              } else if (isFailed) {
                nodeColor = "var(--danger)";
                icon = <XCircle size={18} color="var(--danger)" />;
              }

              return (
                <div key={stage.id} style={styles.nodeRow}>
                  {/* Circle Indicator */}
                  <div style={{ ...styles.circleIndicator, borderColor: nodeColor }}>
                    {icon}
                  </div>
                  
                  {/* Card Description */}
                  <div style={{ 
                    ...styles.stageCard, 
                    borderColor: isActive ? "var(--primary)" : isFailed ? "var(--danger)" : "var(--border-color)",
                    background: isActive ? "rgba(139, 92, 246, 0.04)" : isFailed ? "rgba(239, 68, 68, 0.04)" : "rgba(255,255,255,0.01)"
                  }}>
                    <span style={styles.stageLabel}>{stage.label}</span>
                    <span style={styles.stageStatus}>
                      {isActive ? "Running..." : isDone ? "Completed" : isFailed ? "FAILED" : "Queued"}
                    </span>
                  </div>
                  
                  {/* Connector Line */}
                  {idx < PIPELINE_STAGES.length - 1 && (
                    <div style={{ 
                      ...styles.connectorLine, 
                      backgroundColor: isDone && activeStageIdx > idx ? "var(--success)" : "rgba(255,255,255,0.1)" 
                    }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Trigger controls */}
          <div style={styles.controlRow}>
            {pipelineState === "idle" && (
              <button onClick={triggerPipeline} style={styles.runBtn}>
                <Play size={15} fill="white" />
                <span>Trigger Pipeline</span>
              </button>
            )}
            
            {pipelineState === "running" && (
              <div style={styles.runningState}>
                <Loader2 size={16} className="animate-spin" />
                <span>Deploying Code...</span>
              </div>
            )}

            {(pipelineState === "success" || pipelineState === "failed") && (
              <button onClick={resetPipeline} style={styles.resetBtn}>
                <RefreshCw size={15} />
                <span>Reset Pipeline</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Streaming Console log terminal */}
        <div className="glass-panel" style={styles.logPanel}>
          <div style={styles.logHeader}>
            <Terminal size={16} color="var(--accent)" />
            <span>Console Build Logs</span>
          </div>

          <div style={styles.logBox}>
            {currentLogs.length === 0 ? (
              <div style={styles.emptyLogs}>
                <Terminal size={32} color="var(--text-muted)" />
                <span style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "10px" }}>Pipeline idle. Click 'Trigger Pipeline' to output build stdout.</span>
              </div>
            ) : (
              <div style={styles.logContent}>
                {currentLogs.map((line, idx) => (
                  <div key={idx} style={{ 
                    ...styles.logLine, 
                    color: line.startsWith("✓") ? "var(--success)" : line.startsWith("✗") || line.includes("abort") ? "var(--danger)" : "var(--text-primary)" 
                  }}>
                    {line}
                  </div>
                ))}
              </div>
            )}
          </div>

          {pipelineState === "success" && (
            <div style={styles.successAlert}>
              <CheckCircle2 size={20} color="var(--success)" />
              <div style={{ flex: 1 }}>
                <h4 style={{ color: "var(--success)" }}>Build Passed!</h4>
                <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Pipeline completed successfully. Code deployed. +50 XP</p>
              </div>
            </div>
          )}

          {pipelineState === "failed" && (
            <div style={styles.failAlert}>
              <XCircle size={20} color="var(--danger)" />
              <div style={{ flex: 1 }}>
                <h4 style={{ color: "var(--danger)" }}>Build Failed!</h4>
                <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Automated tests failed. Read console logs and fix build scripts.</p>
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
    gridTemplateColumns: "1fr 1fr",
    gap: "24px"
  },
  flowPanel: {
    padding: "24px",
    display: "flex",
    flexDirection: "column"
  },
  flowHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "10px"
  },
  selector: {
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  selectLabel: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    fontWeight: "600"
  },
  select: {
    background: "var(--bg-input)",
    border: "1px solid var(--border-color)",
    color: "var(--text-primary)",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    outline: "none"
  },
  nodeColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    position: "relative"
  },
  nodeRow: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    position: "relative"
  },
  circleIndicator: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    border: "2px solid",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--bg-dark)",
    zIndex: 2
  },
  numIcon: {
    fontSize: "12px",
    fontWeight: "700",
    color: "var(--text-muted)"
  },
  stageCard: {
    flex: 1,
    border: "1px solid",
    borderRadius: "10px",
    padding: "10px 16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  stageLabel: {
    fontSize: "13px",
    fontWeight: "700",
    color: "var(--text-primary)"
  },
  stageStatus: {
    fontSize: "11px",
    fontWeight: "600",
    color: "var(--text-muted)"
  },
  connectorLine: {
    width: "2px",
    height: "20px",
    position: "absolute",
    left: "15px",
    top: "30px",
    zIndex: 1
  },
  controlRow: {
    marginTop: "24px",
    display: "flex",
    justifyContent: "center"
  },
  runBtn: {
    background: "var(--primary-dark)",
    color: "white",
    border: "none",
    padding: "10px 24px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "13px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    boxShadow: "0 4px 10px var(--primary-glow)"
  },
  runningState: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "var(--primary)",
    fontWeight: "700",
    fontSize: "13px"
  },
  resetBtn: {
    background: "transparent",
    border: "1px solid var(--border-color)",
    color: "var(--text-secondary)",
    padding: "10px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  logPanel: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  logHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    fontWeight: "700",
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "10px"
  },
  logBox: {
    flex: 1,
    background: "#05070e",
    border: "1px solid var(--border-color)",
    borderRadius: "10px",
    padding: "16px",
    fontFamily: "var(--font-mono)",
    fontSize: "11px",
    minHeight: "300px",
    overflowY: "auto"
  },
  emptyLogs: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    textAlign: "center"
  },
  logContent: {
    display: "flex",
    flexDirection: "column-reverse",
    gap: "4px"
  },
  logLine: {
    borderBottom: "1px solid rgba(255,255,255,0.01)",
    paddingBottom: "2px"
  },
  successAlert: {
    background: "rgba(52, 211, 153, 0.08)",
    border: "1px solid rgba(52, 211, 153, 0.2)",
    padding: "12px",
    borderRadius: "10px",
    display: "flex",
    gap: "12px",
    alignItems: "center"
  },
  failAlert: {
    background: "rgba(239, 68, 68, 0.08)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    padding: "12px",
    borderRadius: "10px",
    display: "flex",
    gap: "12px",
    alignItems: "center"
  }
};
