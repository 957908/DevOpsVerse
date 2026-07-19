import React, { useState } from "react";
import { ArrowRight, Box, FileCode, Layers, Server, Play, ShieldAlert, CheckCircle } from "lucide-react";

export default function DockerVisualizer({ onXpGain, completedChallenges }) {
  const [baseImage, setBaseImage] = useState("node:18-alpine");
  const [workDir, setWorkDir] = useState("/app");
  const [port, setPort] = useState("3000");
  const [buildStep, setBuildStep] = useState(1); // 1: Dockerfile, 2: Build Image, 3: Container Run
  const [isBuilding, setIsBuilding] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const triggerBuild = () => {
    setIsBuilding(true);
    setTimeout(() => {
      setIsBuilding(false);
      setBuildStep(2);
    }, 2000);
  };

  const triggerRun = () => {
    setBuildStep(3);
    if (!completedChallenges.includes("docker_build")) {
      onXpGain(50, "docker_build", "Docker Containerizer");
    }
  };

  const resetAll = () => {
    setBuildStep(1);
    setIsBuilding(false);
  };

  const dockerfileCode = `FROM ${baseImage}
WORKDIR ${workDir}
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE ${port}
CMD ["npm", "start"]`;

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>Docker Container Hub</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Learn how applications translate to Docker images, volumes, and running container processes through interactive step-by-step builds.
      </p>

      <div style={styles.grid}>
        {/* Dockerfile Configuration controls */}
        <div className="glass-panel" style={styles.panel}>
          <h3 style={styles.panelTitle}>
            <FileCode size={18} color="var(--primary)" />
            <span>Step 1: Configure Dockerfile</span>
          </h3>

          <div style={styles.field}>
            <label style={styles.label}>Select Base Image (FROM)</label>
            <select 
              value={baseImage} 
              onChange={(e) => setBaseImage(e.target.value)} 
              disabled={buildStep > 1}
              style={styles.select}
            >
              <option value="node:18-alpine">node:18-alpine (Recommended for Javascript)</option>
              <option value="python:3.9-slim">python:3.9-slim (Recommended for Python)</option>
              <option value="nginx:alpine">nginx:alpine (Recommended for static web sites)</option>
              <option value="ubuntu:22.04">ubuntu:22.04 (Base operating system)</option>
            </select>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Working Directory (WORKDIR)</label>
            <input 
              type="text" 
              value={workDir} 
              onChange={(e) => setWorkDir(e.target.value)}
              disabled={buildStep > 1}
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Container Port (EXPOSE)</label>
            <input 
              type="number" 
              value={port} 
              onChange={(e) => setPort(e.target.value)}
              disabled={buildStep > 1}
              style={styles.input}
            />
          </div>

          {buildStep === 1 && (
            <button 
              onClick={triggerBuild} 
              disabled={isBuilding}
              style={styles.buildBtn}
            >
              {isBuilding ? "Building Image layers..." : "Build Docker Image"}
            </button>
          )}

          {buildStep > 1 && (
            <button onClick={resetAll} style={styles.resetBtn}>
              Start Over / Edit Dockerfile
            </button>
          )}
        </div>

        {/* Live Visual Pipeline */}
        <div className="glass-panel" style={styles.canvasPanel}>
          <h3 style={styles.panelTitle}>
            <Layers size={18} color="var(--secondary)" />
            <span>Interactive Container Pipeline</span>
          </h3>

          <div style={styles.flowContainer}>
            {/* Stage 1: App code & Dockerfile */}
            <div style={{ ...styles.flowNode, border: buildStep === 1 ? "1px solid var(--primary)" : "1px solid var(--border-color)" }}>
              <FileCode size={32} color={buildStep >= 1 ? "var(--primary)" : "var(--text-muted)"} />
              <h4 style={styles.nodeName}>Dockerfile</h4>
              <pre style={styles.codePreview}>{dockerfileCode}</pre>
            </div>

            <ArrowRight size={24} color={buildStep >= 2 ? "var(--secondary)" : "var(--border-color)"} />

            {/* Stage 2: Built Image Layers */}
            <div style={{ 
              ...styles.flowNode, 
              border: buildStep === 2 ? "1px solid var(--secondary)" : "1px solid var(--border-color)",
              boxShadow: buildStep === 2 ? "0 0 20px var(--secondary-glow)" : "none"
            }}>
              <Layers size={32} color={buildStep >= 2 ? "var(--secondary)" : "var(--text-muted)"} />
              <h4 style={styles.nodeName}>Docker Image</h4>
              {buildStep >= 2 ? (
                <div style={styles.layersBox}>
                  <div style={styles.layerItem}>Layer 3: CMD node/python</div>
                  <div style={styles.layerItem}>Layer 2: Source Code</div>
                  <div style={styles.layerItem}>Layer 1: Base ({baseImage})</div>
                </div>
              ) : (
                <span style={styles.inactiveText}>Pending image build...</span>
              )}

              {buildStep === 2 && (
                <button onClick={triggerRun} style={styles.runBtn}>
                  <Play size={14} fill="white" />
                  <span>Run Container</span>
                </button>
              )}
            </div>

            <ArrowRight size={24} color={buildStep >= 3 ? "var(--accent)" : "var(--border-color)"} />

            {/* Stage 3: Running Container */}
            <div style={{ 
              ...styles.flowNode, 
              border: buildStep === 3 ? "1px solid var(--accent)" : "1px solid var(--border-color)",
              boxShadow: buildStep === 3 ? "0 0 25px var(--accent-glow)" : "none"
            }}>
              <Box size={32} color={buildStep >= 3 ? "var(--accent)" : "var(--text-muted)"} className={buildStep === 3 ? "pulse-glow-border" : ""} />
              <h4 style={styles.nodeName}>Container Process</h4>
              {buildStep >= 3 ? (
                <div style={styles.containerDetails}>
                  <div style={styles.containerActiveText}>● RUNNING</div>
                  <div style={styles.detailsRow}>
                    <span>Port:</span>
                    <span style={{ color: "var(--accent)" }}>{port} {"->"} {port}</span>
                  </div>
                  <div style={styles.detailsRow}>
                    <span>IP:</span>
                    <span>172.17.0.2</span>
                  </div>
                  <div style={styles.detailsRow}>
                    <span>Disk Mount:</span>
                    <span>/var/lib/docker</span>
                  </div>
                  
                  <div style={styles.congratulationsBox}>
                    <CheckCircle size={14} color="var(--success)" />
                    <span>+50 XP Earned!</span>
                  </div>
                </div>
              ) : (
                <span style={styles.inactiveText}>Waiting for run trigger...</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1.8fr",
    gap: "24px"
  },
  panel: {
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
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  label: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    fontWeight: "600"
  },
  select: {
    background: "var(--bg-input)",
    border: "1px solid var(--border-color)",
    color: "var(--text-primary)",
    padding: "10px",
    borderRadius: "8px",
    outline: "none",
    fontSize: "13px"
  },
  input: {
    background: "var(--bg-input)",
    border: "1px solid var(--border-color)",
    color: "var(--text-primary)",
    padding: "10px",
    borderRadius: "8px",
    outline: "none",
    fontSize: "13px",
    fontFamily: "var(--font-mono)"
  },
  buildBtn: {
    background: "var(--primary-dark)",
    color: "white",
    border: "none",
    padding: "12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "14px",
    marginTop: "8px",
    boxShadow: "0 4px 10px var(--primary-glow)",
    transition: "all 0.2s"
  },
  resetBtn: {
    background: "transparent",
    border: "1px solid var(--border-color)",
    color: "var(--text-secondary)",
    padding: "10px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "13px"
  },
  canvasPanel: {
    padding: "24px"
  },
  flowContainer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    marginTop: "20px"
  },
  flowNode: {
    flex: 1,
    background: "rgba(255,255,255,0.02)",
    borderRadius: "12px",
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "12px",
    minHeight: "330px",
    textAlign: "center",
    transition: "all 0.3s ease"
  },
  nodeName: {
    fontSize: "14px",
    fontWeight: "700"
  },
  codePreview: {
    textAlign: "left",
    background: "#05070e",
    padding: "10px",
    borderRadius: "6px",
    width: "100%",
    fontSize: "10px",
    fontFamily: "var(--font-mono)",
    color: "var(--primary)",
    overflowX: "auto",
    lineHeight: "1.4"
  },
  layersBox: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  layerItem: {
    background: "rgba(45, 212, 191, 0.08)",
    border: "1px solid rgba(45, 212, 191, 0.2)",
    borderRadius: "6px",
    padding: "6px",
    fontSize: "10px",
    color: "var(--secondary)",
    fontWeight: "600"
  },
  runBtn: {
    background: "var(--secondary)",
    color: "var(--bg-dark)",
    border: "none",
    padding: "8px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "12px",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    boxShadow: "0 4px 10px var(--secondary-glow)",
    marginTop: "auto"
  },
  inactiveText: {
    fontSize: "11px",
    color: "var(--text-muted)",
    margin: "auto 0"
  },
  containerDetails: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  containerActiveText: {
    fontSize: "11px",
    color: "var(--success)",
    fontWeight: "800",
    letterSpacing: "1px"
  },
  detailsRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "10px",
    color: "var(--text-secondary)",
    borderBottom: "1px solid rgba(255,255,255,0.03)",
    paddingBottom: "4px"
  },
  congratulationsBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    color: "var(--success)",
    fontSize: "12px",
    fontWeight: "700",
    background: "rgba(52, 211, 153, 0.05)",
    border: "1px solid rgba(52, 211, 153, 0.15)",
    padding: "6px",
    borderRadius: "6px",
    marginTop: "10px"
  }
};
