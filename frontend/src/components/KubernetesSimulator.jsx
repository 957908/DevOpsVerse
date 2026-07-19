import React, { useState, useEffect } from "react";
import { Server, Sliders, Play, Trash2, ShieldAlert, Cpu, Heart, CheckCircle } from "lucide-react";

export default function KubernetesSimulator({ onXpGain, completedChallenges }) {
  const [replicas, setReplicas] = useState(3);
  const [pods, setPods] = useState([]);
  const [logs, setLogs] = useState(["Cluster initialized. Waiting for Deployment..."]);
  const [isDeployed, setIsDeployed] = useState(false);

  // Sync pods when replicas count changes or deployment triggers
  useEffect(() => {
    if (!isDeployed) return;
    
    // Scale up or scale down pods
    setPods(prevPods => {
      const activePods = prevPods.filter(p => p.status !== "Terminating");
      
      if (activePods.length < replicas) {
        // Scale Up: Add new pods in "Pending" status
        const diff = replicas - activePods.length;
        const newPods = [];
        for (let i = 0; i < diff; i++) {
          const podId = "web-app-" + Math.random().toString(36).substring(2, 7);
          newPods.push({ id: podId, status: "ContainerCreating", cpu: 0, ram: 0 });
          addLog(`ReplicaSet: Scaling up. Spawning Pod ${podId}`);
        }
        return [...prevPods, ...newPods];
      } else if (activePods.length > replicas) {
        // Scale Down: Remove extra pods
        const diff = activePods.length - replicas;
        const updated = [...prevPods];
        let removedCount = 0;
        for (let i = updated.length - 1; i >= 0; i--) {
          if (updated[i].status !== "Terminating" && removedCount < diff) {
            updated[i] = { ...updated[i], status: "Terminating" };
            addLog(`ReplicaSet: Scaling down. Terminating Pod ${updated[i].id}`);
            removedCount++;
          }
        }
        return updated;
      }
      return prevPods;
    });
  }, [replicas, isDeployed]);

  // Handle pod lifecycle state transitions (e.g. ContainerCreating -> Running)
  useEffect(() => {
    const interval = setInterval(() => {
      setPods(prevPods => {
        let changed = false;
        const next = prevPods.map(p => {
          if (p.status === "ContainerCreating") {
            changed = true;
            return { ...p, status: "Running", cpu: Math.floor(Math.random() * 15) + 5, ram: 45 };
          }
          if (p.status === "Terminating") {
            // Remove terminating pods from state completely in next loop
            return null;
          }
          // Randomize active usage metrics
          if (p.status === "Running") {
            return { ...p, cpu: Math.floor(Math.random() * 20) + 5 };
          }
          return p;
        }).filter(Boolean);

        return changed ? next : prevPods;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, []);

  const addLog = (msg) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 15)]);
  };

  const handleDeploy = () => {
    setIsDeployed(true);
    addLog("Deployment 'web-app-deployment' created. Desired replicas: " + replicas);
    const initialPods = Array.from({ length: replicas }).map(() => {
      const podId = "web-app-" + Math.random().toString(36).substring(2, 7);
      return { id: podId, status: "ContainerCreating", cpu: 0, ram: 0 };
    });
    setPods(initialPods);
  };

  const handleDeletePod = (podId) => {
    addLog(`User Command: kubectl delete pod ${podId}`);
    
    // Mark as terminating
    setPods(prev => prev.map(p => p.id === podId ? { ...p, status: "Terminating" } : p));
    
    // Self healing trigger
    setTimeout(() => {
      addLog(`ReplicaSet Controller: Detected pod discrepancy. Active: ${replicas - 1}, Desired: ${replicas}`);
      const newPodId = "web-app-" + Math.random().toString(36).substring(2, 7);
      addLog(`ReplicaSet Controller: Re-scheduling replacement. Spawning Pod ${newPodId}`);
      
      setPods(prev => {
        // Filter out the deleted pod and insert new one
        const cleaned = prev.filter(p => p.id !== podId);
        return [...cleaned, { id: newPodId, status: "ContainerCreating", cpu: 0, ram: 0 }];
      });

      if (!completedChallenges.includes("k8s_self_heal")) {
        onXpGain(50, "k8s_self_heal", "Cluster Operator");
      }
    }, 2000);
  };

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>Kubernetes Cluster Simulator</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Observe how Kubernetes manages container replication, scales applications dynamically, and self-heals by instantly recovering from crashes.
      </p>

      <div style={styles.grid}>
        {/* Left Side: Controller Console */}
        <div className="glass-panel" style={styles.panel}>
          <h3 style={styles.panelTitle}>
            <Sliders size={18} color="var(--primary)" />
            <span>Scale & Controller Controls</span>
          </h3>

          {!isDeployed ? (
            <div style={styles.deployBox}>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "16px" }}>
                Before managing scale, deploy your microservice application to the cluster.
              </p>
              <button onClick={handleDeploy} style={styles.deployBtn}>
                <Play size={15} fill="white" />
                <span>Deploy App (kubectl apply -f deployment.yaml)</span>
              </button>
            </div>
          ) : (
            <div style={styles.controlBox}>
              <div style={styles.sliderRow}>
                <label style={styles.label}>Desired Replicas: {replicas}</label>
                <input 
                  type="range" 
                  min="1" 
                  max="6" 
                  value={replicas} 
                  onChange={(e) => setReplicas(parseInt(e.target.value))}
                  style={styles.slider}
                />
              </div>

              <div style={styles.infoStrip}>
                <Heart size={14} color="var(--danger)" fill="var(--danger)" />
                <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                  Click the trash icon 🗑️ on any pod to delete it and watch Kubernetes self-heal.
                </span>
              </div>
            </div>
          )}

          {/* Event Logs */}
          <div style={styles.logBox}>
            <span style={styles.logTitle}>Cluster Event Stream:</span>
            <div style={styles.logLines}>
              {logs.map((log, idx) => (
                <div key={idx} style={styles.logLine}>{log}</div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Visual Cluster nodes */}
        <div className="glass-panel" style={styles.clusterCanvas}>
          <h3 style={styles.panelTitle}>
            <Server size={18} color="var(--secondary)" />
            <span>Live Cluster State (Namespace: default)</span>
          </h3>

          {!isDeployed ? (
            <div style={styles.emptyCluster}>
              <Server size={48} color="var(--text-muted)" />
              <p style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: "12px" }}>Cluster is idle. Trigger a Deployment to view active nodes.</p>
            </div>
          ) : (
            <div style={styles.podsGrid}>
              {pods.map(p => {
                const isRunning = p.status === "Running";
                const isCreating = p.status === "ContainerCreating";
                const color = isRunning ? "var(--success)" : isCreating ? "var(--warning)" : "var(--danger)";
                
                return (
                  <div key={p.id} style={{ 
                    ...styles.podCard, 
                    borderColor: color,
                    boxShadow: isRunning ? "0 0 15px rgba(52, 211, 153, 0.15)" : "none"
                  }}>
                    <div style={styles.podCardHeader}>
                      <span style={{ ...styles.statusDot, backgroundColor: color }} />
                      <span style={styles.podName}>{p.id}</span>
                      {isRunning && (
                        <button 
                          onClick={() => handleDeletePod(p.id)}
                          style={styles.deleteBtn}
                          title="Delete Pod (Simulate Failure)"
                        >
                          <Trash2 size={13} color="var(--danger)" />
                        </button>
                      )}
                    </div>

                    <div style={styles.podStats}>
                      <div style={styles.statRow}>
                        <span>Status:</span>
                        <span style={{ color, fontWeight: "600" }}>{p.status}</span>
                      </div>
                      <div style={styles.statRow}>
                        <span>CPU:</span>
                        <span>{p.cpu}%</span>
                      </div>
                      <div style={styles.statRow}>
                        <span>RAM:</span>
                        <span>{p.ram}MB</span>
                      </div>
                    </div>
                  </div>
                );
              })}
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
  deployBox: {
    padding: "16px",
    background: "rgba(255,255,255,0.02)",
    border: "1px solid var(--border-color)",
    borderRadius: "10px",
    textAlign: "center"
  },
  deployBtn: {
    background: "var(--primary-dark)",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "13px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    width: "100%",
    boxShadow: "0 4px 10px var(--primary-glow)"
  },
  controlBox: {
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  sliderRow: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  label: {
    fontSize: "13px",
    fontWeight: "600",
    color: "var(--text-primary)"
  },
  slider: {
    width: "100%",
    height: "6px",
    background: "rgba(255,255,255,0.1)",
    borderRadius: "3px",
    outline: "none"
  },
  infoStrip: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(239, 68, 68, 0.05)",
    border: "1px solid rgba(239, 68, 68, 0.15)",
    padding: "8px 12px",
    borderRadius: "8px"
  },
  logBox: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    flex: 1
  },
  logTitle: {
    fontSize: "12px",
    color: "var(--text-muted)",
    fontWeight: "600"
  },
  logLines: {
    background: "#05070e",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    padding: "10px",
    fontFamily: "var(--font-mono)",
    fontSize: "11px",
    color: "var(--accent)",
    height: "180px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "4px"
  },
  logLine: {
    borderBottom: "1px solid rgba(255,255,255,0.02)",
    paddingBottom: "2px"
  },
  clusterCanvas: {
    padding: "24px"
  },
  emptyCluster: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "300px"
  },
  podsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
    gap: "16px",
    marginTop: "20px"
  },
  podCard: {
    background: "rgba(255, 255, 255, 0.01)",
    border: "1px solid",
    borderRadius: "12px",
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    transition: "all 0.3s ease"
  },
  podCardHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    justifyContent: "space-between"
  },
  statusDot: {
    width: "8px",
    height: "8px",
    borderRadius: "50%"
  },
  podName: {
    fontSize: "12px",
    fontWeight: "700",
    fontFamily: "var(--font-mono)",
    flex: 1,
    overflow: "hidden",
    textOverflow: "ellipsis"
  },
  deleteBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: "4px",
    borderRadius: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  podStats: {
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  statRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "11px",
    color: "var(--text-secondary)"
  }
};
