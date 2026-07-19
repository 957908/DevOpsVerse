import React, { useState } from "react";
import { Play, FileText, ChevronRight, Settings, CheckCircle2, Database, HelpCircle } from "lucide-react";

export default function TerraformPlanner({ onXpGain, completedChallenges }) {
  const [tfState, setTfState] = useState("uninitialized"); // uninitialized, initialized, planned, applied
  const [consoleLogs, setConsoleLogs] = useState(["Workspace empty. Run 'terraform init' to start."]);
  const [selectedSize, setSelectedSize] = useState("t2.micro");

  const addLog = (msg) => {
    setConsoleLogs(prev => [...prev, msg]);
  };

  const handleInit = () => {
    setTfState("initializing");
    addLog("Initializing the backend...");
    addLog("Downloading provider plugin 'aws' v5.0.0...");
    setTimeout(() => {
      setTfState("initialized");
      addLog("✔ Terraform has been successfully initialized!");
      addLog("Hint: Now run 'terraform plan' to inspect proposed resources.");
    }, 1500);
  };

  const handlePlan = () => {
    addLog("Terraform will perform the following actions:");
    addLog(`  + aws_instance.web_server\n      ami: \"ami-0c55b159cbfafe1f0\"\n      instance_type: \"${selectedSize}\"\n      tags.Name: \"DevOpsVerse-Server\"`);
    addLog("  + aws_security_group.allow_web\n      ingress: [port 80, 22]\n      egress: [all ports]");
    addLog("Plan: 2 to add, 0 to change, 0 to destroy.");
    setTfState("planned");
  };

  const handleApply = () => {
    setTfState("applying");
    addLog("Applying plan...");
    addLog("aws_security_group.allow_web: Creating...");
    setTimeout(() => {
      addLog("aws_security_group.allow_web: Creation complete after 2s");
      addLog("aws_instance.web_server: Creating...");
      setTimeout(() => {
        addLog(`aws_instance.web_server: Creation complete (ID: i-083f8b2d13) after 4s`);
        addLog("✔ Apply complete! Resources: 2 added, 0 changed, 0 destroyed.");
        setTfState("applied");
        if (!completedChallenges.includes("terraform_applied")) {
          onXpGain(50, "terraform_applied", "IaC Specialist");
        }
      }, 1500);
    }, 1000);
  };

  const resetAll = () => {
    setTfState("uninitialized");
    setConsoleLogs(["Workspace reset. Run 'terraform init' to start."]);
  };

  const hclCode = `provider "aws" {
  region = "us-east-1"
}

resource "aws_security_group" "allow_web" {
  name        = "allow_web_traffic"
  description = "Allow inbound HTTP/SSH"
  
  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "web_server" {
  ami           = "ami-0c55b159cbfafe1f0"
  instance_type = "${selectedSize}"
  security_groups = [aws_security_group.allow_web.name]

  tags = {
    Name = "DevOpsVerse-Server"
  }
}`;

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>Terraform IaC Planner</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Define your infrastructure using declarative HashiCorp Configuration Language (HCL). Initialize providers, compile plans, and watch cloud resources provision visually.
      </p>

      <div style={styles.grid}>
        {/* Left Side: Code Editor & CLI buttons */}
        <div className="glass-panel" style={styles.editorPanel}>
          <div style={styles.editorHeader}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <FileText size={16} color="var(--primary)" />
              <span style={{ fontSize: "13px", fontWeight: "700" }}>main.tf</span>
            </div>
            <div style={styles.configRow}>
              <label style={styles.configLabel}>Instance:</label>
              <select 
                value={selectedSize} 
                onChange={(e) => setSelectedSize(e.target.value)} 
                disabled={tfState !== "uninitialized" && tfState !== "initialized"}
                style={styles.select}
              >
                <option value="t2.micro">t2.micro (Free Tier)</option>
                <option value="t3.medium">t3.medium (Dev Workload)</option>
                <option value="m5.large">m5.large (Prod Workload)</option>
              </select>
            </div>
          </div>

          <pre style={styles.editorCode}>{hclCode}</pre>

          {/* Action CLI Buttons */}
          <div style={styles.cliActions}>
            {tfState === "uninitialized" && (
              <button onClick={handleInit} style={styles.actionBtn}>
                <span>terraform init</span>
              </button>
            )}
            
            {tfState === "initializing" && (
              <button disabled style={{ ...styles.actionBtn, opacity: 0.7 }}>
                <span>Initializing...</span>
              </button>
            )}

            {(tfState === "initialized" || tfState === "planned") && (
              <div style={{ display: "flex", gap: "10px", width: "100%" }}>
                <button onClick={handlePlan} style={{ ...styles.actionBtn, flex: 1 }}>
                  <span>terraform plan</span>
                </button>
                {tfState === "planned" && (
                  <button onClick={handleApply} style={{ ...styles.applyBtn, flex: 1 }}>
                    <span>terraform apply</span>
                  </button>
                )}
              </div>
            )}

            {tfState === "applying" && (
              <button disabled style={{ ...styles.applyBtn, opacity: 0.7, width: "100%" }}>
                <span>Applying Resources...</span>
              </button>
            )}

            {tfState === "applied" && (
              <button onClick={resetAll} style={styles.resetBtn}>
                <span>Destroy Resources (terraform destroy)</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Execution Logs & Visual AWS Map */}
        <div style={styles.rightPane}>
          {/* CLI stdout log */}
          <div className="glass-panel" style={styles.logsBox}>
            <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: "600", display: "block", marginBottom: "8px" }}>
              Terminal Output
            </span>
            <div style={styles.stdoutLines}>
              {consoleLogs.map((log, i) => (
                <div key={i} style={styles.stdoutLine}>{log}</div>
              ))}
            </div>
          </div>

          {/* AWS Graphic provisioned resources */}
          <div className="glass-panel" style={styles.awsCanvas}>
            <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: "600", display: "block", marginBottom: "14px" }}>
              AWS Infrastructure Cloud Map
            </span>

            <div style={{ 
              ...styles.vpcContainer, 
              borderColor: tfState === "applied" ? "var(--secondary)" : "var(--border-color)",
              background: tfState === "applied" ? "rgba(45, 212, 191, 0.02)" : "transparent"
            }}>
              <div style={styles.vpcLabel}>AWS Virtual Private Cloud (VPC)</div>
              
              {tfState === "applied" ? (
                <div style={styles.awsResources}>
                  <div style={styles.awsCard}>
                    <Settings size={20} color="var(--primary)" />
                    <span style={styles.awsCardTitle}>Security Group</span>
                    <span style={styles.awsCardMeta}>Allow: Port 80, 22</span>
                  </div>

                  <div style={styles.awsCard}>
                    <Database size={20} color="var(--secondary)" />
                    <span style={styles.awsCardTitle}>EC2 Instance</span>
                    <span style={styles.awsCardMeta}>Type: {selectedSize}</span>
                  </div>
                </div>
              ) : (
                <div style={styles.emptyAWS}>
                  <HelpCircle size={32} color="var(--text-muted)" />
                  <span style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "8px" }}>No resources provisioned. Run 'terraform apply' to deploy.</span>
                </div>
              )}
            </div>

            {tfState === "applied" && (
              <div style={styles.successBlock}>
                <CheckCircle2 size={16} color="var(--success)" />
                <span>IaC Resources Provisioned Successfully (+50 XP)</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "1.2fr 1fr",
    gap: "24px",
    alignItems: "stretch"
  },
  editorPanel: {
    padding: "20px",
    display: "flex",
    flexDirection: "column"
  },
  editorHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "8px"
  },
  configRow: {
    display: "flex",
    alignItems: "center",
    gap: "6px"
  },
  configLabel: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    fontWeight: "600"
  },
  select: {
    background: "var(--bg-input)",
    border: "1px solid var(--border-color)",
    color: "var(--text-primary)",
    padding: "3px 6px",
    borderRadius: "4px",
    fontSize: "11px",
    outline: "none"
  },
  editorCode: {
    background: "#05070e",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    padding: "16px",
    fontFamily: "var(--font-mono)",
    fontSize: "11px",
    lineHeight: "1.5",
    color: "#c0caf5",
    overflowX: "auto",
    flex: 1
  },
  cliActions: {
    marginTop: "16px",
    display: "flex",
    gap: "10px"
  },
  actionBtn: {
    background: "rgba(139, 92, 246, 0.15)",
    border: "1px solid rgba(139, 92, 246, 0.3)",
    color: "#a78bfa",
    fontFamily: "var(--font-mono)",
    fontSize: "12px",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    transition: "all 0.2s"
  },
  applyBtn: {
    background: "var(--primary-dark)",
    border: "none",
    color: "white",
    fontFamily: "var(--font-mono)",
    fontSize: "12px",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    boxShadow: "0 4px 10px var(--primary-glow)"
  },
  resetBtn: {
    background: "rgba(239, 68, 68, 0.08)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    color: "#f87171",
    fontFamily: "var(--font-mono)",
    fontSize: "12px",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    width: "100%"
  },
  rightPane: {
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },
  logsBox: {
    padding: "16px",
    flex: 1
  },
  stdoutLines: {
    background: "#05070e",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    padding: "12px",
    fontFamily: "var(--font-mono)",
    fontSize: "10px",
    color: "var(--secondary)",
    height: "120px",
    overflowY: "auto",
    lineHeight: "1.4"
  },
  stdoutLine: {
    marginBottom: "2px"
  },
  awsCanvas: {
    padding: "20px"
  },
  vpcContainer: {
    border: "2px dashed",
    borderRadius: "12px",
    padding: "16px",
    position: "relative",
    minHeight: "140px",
    transition: "all 0.3s ease"
  },
  vpcLabel: {
    fontSize: "10px",
    color: "var(--text-muted)",
    fontWeight: "700",
    textTransform: "uppercase",
    position: "absolute",
    top: "-8px",
    left: "12px",
    background: "var(--bg-dark)",
    padding: "0 6px"
  },
  awsResources: {
    display: "flex",
    gap: "16px",
    marginTop: "8px"
  },
  awsCard: {
    flex: 1,
    background: "rgba(255,255,255,0.02)",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    padding: "10px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: "4px"
  },
  awsCardTitle: {
    fontSize: "11px",
    fontWeight: "700",
    color: "var(--text-primary)"
  },
  awsCardMeta: {
    fontSize: "9px",
    color: "var(--text-muted)"
  },
  emptyAWS: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "100px"
  },
  successBlock: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "11px",
    color: "var(--success)",
    fontWeight: "700",
    marginTop: "12px"
  }
};
