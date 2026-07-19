import React from "react";
import { Terminal, GitBranch, Box, Server, Play, FileCode2, Cpu, ShieldCheck, Award, ChevronRight } from "lucide-react";

export default function DashboardView({ userStats, setTab }) {
  const roadmapSteps = [
    { id: "linux", label: "Linux Academy", icon: Terminal, desc: "Directories, files, permissions, systemctl logs", status: "Learn" },
    { id: "git", label: "Git Playground", icon: GitBranch, desc: "Commits, checkout branches, visual merges", status: "Practice" },
    { id: "docker", label: "Docker Hub", icon: Box, desc: "Dockerfiles, layers, running isolated containers", status: "Build" },
    { id: "k8s", label: "Kubernetes Cluster", icon: Server, desc: "Scaling pods, self-healing replica controllers", status: "Orchestrate" },
    { id: "pipeline", label: "CI/CD Pipelines", icon: Play, desc: "Automate builds, test gates, webhooks, slack alerts", status: "Automate" },
    { id: "terraform", label: "Terraform IaC", icon: FileCode2, desc: "Define infrastructure as code, dry run planning", status: "Provision" },
    { id: "monitoring", label: "Monitoring Metrics", icon: Cpu, desc: "Prometheus scrapes, Grafana canvas metric graphs", status: "Observe" },
    { id: "secops", label: "DevSecOps Scan", icon: ShieldCheck, desc: "Image layers CVE scans, Secrets leak scanner", status: "Secure" }
  ];

  const totalLessons = 14;
  const completedCount = userStats.completed_challenges.length;
  const progressRatio = Math.min((completedCount / totalLessons) * 100, 100);

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 className="gradient-text" style={{ fontSize: "32px", marginBottom: "6px" }}>DevOpsVerse Learning Dashboard</h1>
          <p style={{ color: "var(--text-secondary)" }}>Your AI-powered virtual mentor to learn systems administration, infrastructure orchestration, and automated pipelines.</p>
        </div>
        <div className="glass-panel" style={styles.xpBox}>
          <span style={{ fontSize: "11px", color: "var(--text-secondary)", fontWeight: "600" }}>Total Score</span>
          <h2 style={{ fontSize: "28px", color: "var(--secondary)" }}>{userStats.xp} <span style={{ fontSize: "14px", fontWeight: "normal" }}>XP</span></h2>
        </div>
      </div>

      <div style={styles.dashboardLayout}>
        {/* Left Side: Learning Roadmap */}
        <div style={styles.leftPane}>
          <div className="glass-panel" style={styles.roadmapPanel}>
            <h3 style={styles.panelTitle}>
              <Award size={18} color="var(--primary)" />
              <span>Interactive DevOps Roadmap</span>
            </h3>
            
            <div style={styles.roadmapFlow}>
              {roadmapSteps.map((step, idx) => {
                const Icon = step.icon;
                const isCompleted = userStats.completed_challenges.some(c => c.startsWith(step.id));
                return (
                  <div key={step.id} style={styles.roadmapNode}>
                    <div style={{
                      ...styles.nodeIconCircle,
                      borderColor: isCompleted ? "var(--success)" : "var(--border-color)",
                      boxShadow: isCompleted ? "0 0 10px rgba(52, 211, 153, 0.15)" : "none"
                    }}>
                      <Icon size={18} color={isCompleted ? "var(--success)" : "var(--text-secondary)"} />
                    </div>

                    <div style={styles.nodeDetails}>
                      <div style={styles.nodeLabelRow}>
                        <span style={styles.nodeLabel}>{step.label}</span>
                        <span style={{ 
                          ...styles.statusTag, 
                          color: isCompleted ? "var(--success)" : "var(--accent)"
                        }}>
                          {isCompleted ? "Completed" : step.status}
                        </span>
                      </div>
                      <div style={styles.nodeDesc}>{step.desc}</div>
                    </div>

                    <button onClick={() => setTab(step.id)} style={styles.launchBtn}>
                      <span>Enter</span>
                      <ChevronRight size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Industry Workflow Graphic & Stats */}
        <div style={styles.rightPane}>
          {/* Progress Analytics Card */}
          <div className="glass-panel" style={styles.progressCard}>
            <h3 style={{ fontSize: "16px", marginBottom: "12px" }}>Syllabus Completion</h3>
            <div style={styles.progressRow}>
              <div style={styles.progressBarBg}>
                <div style={{ ...styles.progressBarFill, width: `${progressRatio}%` }} />
              </div>
              <span style={styles.progressLabel}>{completedCount} / {totalLessons} Passed</span>
            </div>
            <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "10px", lineHeight: "1.4" }}>
              Unlock levels, earn profile badges, and solve daily challenge questions to complete the syllabus track.
            </p>
          </div>

          {/* DevOps Pipeline Diagram */}
          <div className="glass-panel" style={styles.pipelineCard}>
            <h3 style={{ fontSize: "16px", marginBottom: "14px" }}>Module 11: Real Industry GitOps Pipeline</h3>
            <p style={{ fontSize: "11px", color: "var(--text-secondary)", marginBottom: "18px" }}>
              Visual trace showing code promotion from developer commit to Kubernetes cluster status warnings.
            </p>

            <svg viewBox="0 0 320 200" style={styles.svgCanvas}>
              {/* Connection curves */}
              <path d="M 40 40 L 160 40 L 160 100 L 280 100" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
              <path d="M 280 100 L 160 100 L 160 160 L 40 160" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />

              {/* Developer -> Git */}
              <circle cx="40" cy="40" r="18" fill="rgba(139, 92, 246, 0.15)" stroke="var(--primary)" strokeWidth="1" />
              <text x="40" y="44" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">DEV</text>

              {/* Git -> Jenkins */}
              <circle cx="160" cy="40" r="18" fill="rgba(45, 212, 191, 0.15)" stroke="var(--secondary)" strokeWidth="1" />
              <text x="160" y="44" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">JENKINS</text>

              {/* Jenkins -> Docker */}
              <circle cx="160" cy="100" r="18" fill="rgba(96, 165, 250, 0.15)" stroke="var(--accent)" strokeWidth="1" />
              <text x="160" y="104" textAnchor="middle" fill="white" fontSize="10" fontWeight="700">DOCKER</text>

              {/* Docker -> Kubernetes */}
              <circle cx="280" cy="100" r="18" fill="rgba(52, 211, 153, 0.15)" stroke="var(--success)" strokeWidth="1" />
              <text x="280" y="104" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">K8S</text>

              {/* K8s -> Prometheus */}
              <circle cx="160" cy="160" r="18" fill="rgba(251, 191, 36, 0.15)" stroke="var(--warning)" strokeWidth="1" />
              <text x="160" y="164" textAnchor="middle" fill="white" fontSize="8" fontWeight="700">MONITOR</text>

              {/* Monitor -> Alert Slack */}
              <circle cx="40" cy="160" r="18" fill="rgba(248, 113, 113, 0.15)" stroke="var(--danger)" strokeWidth="1" />
              <text x="40" y="164" textAnchor="middle" fill="white" fontSize="9" fontWeight="700">SLACK</text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "24px"
  },
  xpBox: {
    padding: "12px 24px",
    textAlign: "right"
  },
  dashboardLayout: {
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr",
    gap: "24px",
    alignItems: "stretch"
  },
  leftPane: {
    display: "flex",
    flexDirection: "column"
  },
  roadmapPanel: {
    padding: "24px"
  },
  panelTitle: {
    fontSize: "18px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "12px",
    marginBottom: "16px"
  },
  roadmapFlow: {
    display: "flex",
    flexDirection: "column",
    gap: "14px"
  },
  roadmapNode: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    background: "rgba(255,255,255,0.01)",
    border: "1px solid var(--border-color)",
    borderRadius: "12px",
    padding: "12px 16px",
    position: "relative"
  },
  nodeIconCircle: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    border: "2px solid",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "var(--bg-dark)"
  },
  nodeDetails: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "2px"
  },
  nodeLabelRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  nodeLabel: {
    fontSize: "14px",
    fontWeight: "700",
    color: "var(--text-primary)"
  },
  statusTag: {
    fontSize: "10px",
    fontWeight: "700"
  },
  nodeDesc: {
    fontSize: "11px",
    color: "var(--text-secondary)"
  },
  launchBtn: {
    background: "rgba(255,255,255,0.03)",
    border: "1px solid var(--border-color)",
    color: "var(--text-secondary)",
    padding: "6px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "11px",
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    transition: "all 0.2s"
  },
  rightPane: {
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },
  progressCard: {
    padding: "20px"
  },
  progressRow: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginTop: "8px"
  },
  progressBarBg: {
    flex: 1,
    height: "8px",
    background: "rgba(255,255,255,0.08)",
    borderRadius: "4px",
    overflow: "hidden"
  },
  progressBarFill: {
    height: "100%",
    background: "linear-gradient(90deg, #8b5cf6, #2dd4bf)",
    borderRadius: "4px",
    transition: "width 0.4s ease"
  },
  progressLabel: {
    fontSize: "11px",
    fontWeight: "700",
    color: "var(--text-secondary)"
  },
  pipelineCard: {
    padding: "20px"
  },
  svgCanvas: {
    background: "#05070e",
    border: "1px solid var(--border-color)",
    borderRadius: "10px",
    width: "100%",
    height: "180px",
    padding: "10px"
  }
};
