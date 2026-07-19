import React, { useState, useEffect, useRef } from "react";
import { Cpu, AlertTriangle, Play, RefreshCw, BarChart, Server } from "lucide-react";

export default function MonitoringDashboard({ onXpGain, completedChallenges }) {
  const [loadLevel, setLoadLevel] = useState("normal"); // normal, heavy, critical
  const [cpuUsage, setCpuUsage] = useState(35);
  const [ramUsage, setRamUsage] = useState(58);
  const [alerts, setAlerts] = useState([]);
  const [metricsHistory, setMetricsHistory] = useState(Array(20).fill(35));
  
  const canvasRef = useRef(null);

  // Update metrics based on load level
  useEffect(() => {
    const interval = setInterval(() => {
      let targetCpu = 35;
      let targetRam = 58;

      if (loadLevel === "heavy") {
        targetCpu = Math.floor(Math.random() * 15) + 70;
        targetRam = Math.floor(Math.random() * 5) + 75;
      } else if (loadLevel === "critical") {
        targetCpu = Math.floor(Math.random() * 10) + 90;
        targetRam = Math.floor(Math.random() * 4) + 88;
      } else {
        targetCpu = Math.floor(Math.random() * 15) + 30;
        targetRam = Math.floor(Math.random() * 3) + 55;
      }

      setCpuUsage(targetCpu);
      setRamUsage(targetRam);

      // Save to history list
      setMetricsHistory(prev => [...prev.slice(1), targetCpu]);

      // Handle alerts trigger
      if (targetCpu > 85) {
        const hasActiveAlert = alerts.some(a => a.metric === "CPU");
        if (!hasActiveAlert) {
          const newAlert = {
            id: Date.now(),
            metric: "CPU",
            message: `CRITICAL: CPU usage exceeded 85% (${targetCpu}%) on instance-01`,
            time: new Date().toLocaleTimeString(),
            level: "critical"
          };
          setAlerts(prev => [newAlert, ...prev]);
          
          if (loadLevel === "critical" && !completedChallenges.includes("monitored_alert")) {
            onXpGain(40, "monitored_alert", "Site Reliability Engineer");
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [loadLevel, alerts]);

  // Render CPU metric graph on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Draw background grid lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
    ctx.lineWidth = 1;
    for (let i = 0; i < width; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, height);
      ctx.stroke();
    }
    for (let j = 0; j < height; j += 30) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(width, j);
      ctx.stroke();
    }

    // Plot metrics line
    ctx.beginPath();
    const pointsCount = metricsHistory.length;
    const step = width / (pointsCount - 1);
    
    metricsHistory.forEach((val, index) => {
      const x = index * step;
      // Invert Y coordinate since 0 is top
      const y = height - (val / 100) * height;
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });

    // Draw line glow
    ctx.strokeStyle = loadLevel === "critical" ? "#f87171" : loadLevel === "heavy" ? "#fbbf24" : "#2dd4bf";
    ctx.lineWidth = 3;
    ctx.shadowBlur = 12;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.stroke();

    // Draw gradient area underneath
    ctx.shadowBlur = 0; // reset shadow
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, loadLevel === "critical" ? "rgba(248, 113, 113, 0.15)" : "rgba(45, 212, 191, 0.15)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fill();
  }, [metricsHistory, loadLevel]);

  const clearAlerts = () => {
    setAlerts([]);
  };

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>Monitoring & Logging</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Simulate a Prometheus scraper dashboard. Inject workload traffic to stress the cluster nodes, observe metric alarms, and resolve warnings in AlertManager.
      </p>

      <div style={styles.grid}>
        {/* Left Side: Live Grafana Panels */}
        <div style={styles.leftColumn}>
          {/* Top Info Cards */}
          <div style={styles.statCardsRow}>
            <div className="glass-panel" style={styles.statCard}>
              <Cpu size={16} color="var(--primary)" />
              <div style={styles.statLabel}>CPU Utilization</div>
              <div style={{ ...styles.statVal, color: cpuUsage > 85 ? "var(--danger)" : "var(--text-primary)" }}>{cpuUsage}%</div>
            </div>

            <div className="glass-panel" style={styles.statCard}>
              <Server size={16} color="var(--secondary)" />
              <div style={styles.statLabel}>RAM Allocation</div>
              <div style={{ ...styles.statVal, color: ramUsage > 85 ? "var(--danger)" : "var(--text-primary)" }}>{ramUsage}%</div>
            </div>

            <div className="glass-panel" style={styles.statCard}>
              <BarChart size={16} color="var(--accent)" />
              <div style={styles.statLabel}>Active Scrapers</div>
              <div style={styles.statVal}>3 / 3</div>
            </div>
          </div>

          {/* Time Series Canvas Graph */}
          <div className="glass-panel" style={styles.chartPanel}>
            <div style={styles.chartHeader}>
              <span>Prometheus Scraper: node_cpu_seconds_total (1m rate)</span>
              <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>Live Scrolling metrics</span>
            </div>
            
            <canvas 
              ref={canvasRef} 
              width={500} 
              height={200} 
              style={styles.canvas}
            />
          </div>
        </div>

        {/* Right Side: Alert Manager and Injectors */}
        <div className="glass-panel" style={styles.alertPanel}>
          <div style={styles.panelTitle}>
            <AlertTriangle size={18} color="var(--warning)" />
            <span>AlertManager Notification Center</span>
          </div>

          {/* Load injector buttons */}
          <div style={styles.loadBox}>
            <span style={styles.loadTitle}>Synthesize Traffic Volume:</span>
            <div style={styles.loadBtnGroup}>
              <button 
                onClick={() => setLoadLevel("normal")} 
                style={{ 
                  ...styles.loadBtn, 
                  background: loadLevel === "normal" ? "rgba(52, 211, 153, 0.15)" : "rgba(255,255,255,0.02)",
                  borderColor: loadLevel === "normal" ? "var(--success)" : "var(--border-color)"
                }}
              >
                Normal Load
              </button>
              <button 
                onClick={() => setLoadLevel("heavy")} 
                style={{ 
                  ...styles.loadBtn, 
                  background: loadLevel === "heavy" ? "rgba(251, 191, 36, 0.15)" : "rgba(255,255,255,0.02)",
                  borderColor: loadLevel === "heavy" ? "var(--warning)" : "var(--border-color)"
                }}
              >
                Heavy Stress
              </button>
              <button 
                onClick={() => setLoadLevel("critical")} 
                style={{ 
                  ...styles.loadBtn, 
                  background: loadLevel === "critical" ? "rgba(239, 68, 68, 0.15)" : "rgba(255,255,255,0.02)",
                  borderColor: loadLevel === "critical" ? "var(--danger)" : "var(--border-color)"
                }}
              >
                OOM Spike
              </button>
            </div>
          </div>

          {/* Active alarms list */}
          <div style={styles.alertListWrapper}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={styles.alertListTitle}>Active Metric Warnings:</span>
              {alerts.length > 0 && (
                <button onClick={clearAlerts} style={styles.clearBtn}>
                  <RefreshCw size={11} />
                  <span>Silence Alarm</span>
                </button>
              )}
            </div>

            <div style={styles.alertContainer}>
              {alerts.length === 0 ? (
                <div style={styles.emptyAlerts}>
                  <span>💚 System Healthy</span>
                  <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>All CPU/RAM metrics operating within default configurations.</span>
                </div>
              ) : (
                alerts.map(a => (
                  <div key={a.id} style={styles.alertItem}>
                    <AlertTriangle size={15} color="var(--danger)" />
                    <div style={{ flex: 1 }}>
                      <div style={styles.alertMsg}>{a.message}</div>
                      <div style={styles.alertTime}>timestamp: {a.time}</div>
                    </div>
                  </div>
                ))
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
    gridTemplateColumns: "1.3fr 1fr",
    gap: "24px",
    alignItems: "stretch"
  },
  leftColumn: {
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },
  statCardsRow: {
    display: "flex",
    gap: "16px"
  },
  statCard: {
    flex: 1,
    padding: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  statLabel: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    fontWeight: "600"
  },
  statVal: {
    fontSize: "22px",
    fontWeight: "800",
    transition: "color 0.3s"
  },
  chartPanel: {
    padding: "20px",
    display: "flex",
    flexDirection: "column"
  },
  chartHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
    fontSize: "13px",
    fontWeight: "700"
  },
  canvas: {
    background: "#05070e",
    border: "1px solid var(--border-color)",
    borderRadius: "10px",
    width: "100%",
    height: "220px"
  },
  alertPanel: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },
  panelTitle: {
    fontSize: "18px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "10px"
  },
  loadBox: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  loadTitle: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    fontWeight: "600"
  },
  loadBtnGroup: {
    display: "flex",
    gap: "10px"
  },
  loadBtn: {
    flex: 1,
    border: "1px solid",
    color: "var(--text-primary)",
    padding: "10px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "700",
    transition: "all 0.2s"
  },
  alertListWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    flex: 1
  },
  alertListTitle: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    fontWeight: "600"
  },
  clearBtn: {
    background: "transparent",
    border: "none",
    color: "var(--text-muted)",
    cursor: "pointer",
    fontSize: "11px",
    display: "flex",
    alignItems: "center",
    gap: "4px"
  },
  alertContainer: {
    flex: 1,
    background: "#05070e",
    border: "1px solid var(--border-color)",
    borderRadius: "10px",
    padding: "12px",
    minHeight: "180px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  emptyAlerts: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    textAlign: "center",
    color: "var(--success)",
    fontWeight: "700",
    fontSize: "13px",
    gap: "4px",
    padding: "0 20px"
  },
  alertItem: {
    display: "flex",
    gap: "10px",
    background: "rgba(239, 68, 68, 0.06)",
    border: "1px solid rgba(239, 68, 68, 0.15)",
    padding: "8px 12px",
    borderRadius: "8px",
    alignItems: "center"
  },
  alertMsg: {
    fontSize: "11px",
    color: "var(--text-primary)",
    fontWeight: "600"
  },
  alertTime: {
    fontSize: "9px",
    color: "var(--text-muted)"
  }
};
