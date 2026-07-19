import React, { useState, useEffect } from "react";
import { Search, Monitor, Terminal, Clipboard, Check, ShieldAlert, BookOpen } from "lucide-react";

export default function InstallationAssistant() {
  const [guides, setGuides] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedToolKey, setSelectedToolKey] = useState("docker");
  const [selectedPlatform, setSelectedPlatform] = useState("ubuntu");
  const [copiedIndex, setCopiedIndex] = useState(-1);

  // Fetch installation guides from the FastAPI backend
  useEffect(() => {
    fetch("http://localhost:8000/api/docs/installation")
      .then(res => {
        if (!res.ok) throw new Error("API Offline");
        return res.json();
      })
      .then(data => setGuides(data))
      .catch(() => {
        // Fallback guides database in case backend is not running during local testing
        setGuides({
          docker: {
            name: "Docker",
            description: "Standard containerization platform to run applications in isolated container environments.",
            platforms: {
              ubuntu: {
                prerequisites: "Ubuntu 20.04+, Sudo privileges.",
                commands: [
                  "sudo apt-get update",
                  "sudo apt-get install -y ca-certificates curl gnupg lsb-release",
                  "sudo mkdir -m 0755 -p /etc/apt/keyrings",
                  "curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg",
                  "echo \"deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable\" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null",
                  "sudo apt-get update && sudo apt-get install -y docker-ce docker-ce-cli containerd.io",
                  "sudo usermod -aG docker $USER && newgrp docker"
                ],
                verification: "docker --version && docker run hello-world",
                errors: [
                  { problem: "Cannot connect to the Docker daemon.", solution: "Start service: `sudo systemctl start docker` or `sudo service docker start`." }
                ],
                uninstall: "sudo apt-get purge -y docker-ce docker-ce-cli containerd.io && sudo rm -rf /var/lib/docker",
                upgrade: "sudo apt-get update && sudo apt-get --only-upgrade install -y docker-ce"
              }
            }
          }
        });
      });
  }, []);

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(-1), 2000);
  };

  const toolKeys = Object.keys(guides);
  const filteredTools = toolKeys.filter(key => 
    guides[key].name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeTool = guides[selectedToolKey];
  const activeGuide = activeTool && activeTool.platforms[selectedPlatform];

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>Installation Assistant</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Get clean, copyable commands for setting up, validating, upgrading, and removing popular DevOps engines across different platforms.
      </p>

      <div style={styles.grid}>
        {/* Left Side: Search & Tools Navigation list */}
        <div className="glass-panel" style={styles.leftPane}>
          <div style={styles.searchRow}>
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search DevOps tools..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <div style={styles.toolsList}>
            {filteredTools.map(key => (
              <button
                key={key}
                onClick={() => {
                  setSelectedToolKey(key);
                  // Default to first available platform if ubuntu is not supported
                  const platforms = Object.keys(guides[key].platforms);
                  if (!platforms.includes(selectedPlatform)) {
                    setSelectedPlatform(platforms[0]);
                  }
                }}
                style={{
                  ...styles.toolBtn,
                  borderColor: selectedToolKey === key ? "var(--primary)" : "var(--border-color)",
                  background: selectedToolKey === key ? "rgba(139, 92, 246, 0.05)" : "transparent"
                }}
              >
                <BookOpen size={16} color={selectedToolKey === key ? "var(--primary)" : "var(--text-muted)"} />
                <div style={{ textAlign: "left" }}>
                  <div style={styles.toolBtnName}>{guides[key].name}</div>
                  <div style={styles.toolBtnDesc}>{guides[key].description.substring(0, 45)}...</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Command instructions details */}
        <div className="glass-panel" style={styles.rightPane}>
          {activeTool ? (
            <div style={styles.guideWrapper}>
              <div style={styles.guideHeader}>
                <div>
                  <h2 style={{ fontSize: "20px" }}>{activeTool.name} Installation</h2>
                  <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>{activeTool.description}</p>
                </div>

                {/* OS Platform Selector Tab */}
                <div style={styles.platformSelector}>
                  {Object.keys(activeTool.platforms).map(plat => (
                    <button
                      key={plat}
                      onClick={() => setSelectedPlatform(plat)}
                      style={{
                        ...styles.platTab,
                        background: selectedPlatform === plat ? "var(--primary-dark)" : "rgba(255,255,255,0.02)",
                        color: selectedPlatform === plat ? "white" : "var(--text-secondary)"
                      }}
                    >
                      {plat.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {activeGuide ? (
                <div style={styles.guideContent}>
                  {/* Prerequisites */}
                  <div style={styles.infoSection}>
                    <strong style={styles.sectionTitle}>Prerequisites:</strong>
                    <div style={styles.sectionDesc}>{activeGuide.prerequisites}</div>
                  </div>

                  {/* Commands list */}
                  <div style={styles.infoSection}>
                    <strong style={styles.sectionTitle}>Execution Scripts:</strong>
                    <div style={styles.commandChain}>
                      {activeGuide.commands.map((cmd, index) => (
                        <div key={index} style={styles.commandRow}>
                          <pre style={styles.codeSnippet}>{cmd}</pre>
                          <button
                            onClick={() => copyToClipboard(cmd, index)}
                            style={styles.copyBtn}
                            title="Copy code block"
                          >
                            {copiedIndex === index ? (
                              <Check size={14} color="var(--success)" />
                            ) : (
                              <Clipboard size={14} color="var(--text-secondary)" />
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Verification */}
                  <div style={styles.infoSection}>
                    <strong style={styles.sectionTitle}>Verification Step:</strong>
                    <div style={styles.verifyBox}>
                      <Terminal size={14} color="var(--secondary)" />
                      <pre style={{ margin: 0, fontSize: "11px", color: "var(--secondary)" }}>{activeGuide.verification}</pre>
                    </div>
                  </div>

                  {/* Troubleshooting */}
                  {activeGuide.errors && activeGuide.errors.length > 0 && (
                    <div style={styles.infoSection}>
                      <strong style={styles.sectionTitle}>Troubleshooting & Common Errors:</strong>
                      <div style={styles.errorsContainer}>
                        {activeGuide.errors.map((err, i) => (
                          <div key={i} style={styles.errorItem}>
                            <div style={styles.errorProblem}>
                              <ShieldAlert size={14} color="var(--danger)" />
                              <strong>Problem:</strong> {err.problem}
                            </div>
                            <div style={styles.errorSolution}>
                              <strong>Fix:</strong> {err.solution}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Uninstall / Upgrade */}
                  <div style={styles.footerInfo}>
                    <div style={styles.footerCol}>
                      <strong>Upgrade:</strong>
                      <pre style={styles.footerCode}>{activeGuide.upgrade}</pre>
                    </div>
                    <div style={styles.footerCol}>
                      <strong>Uninstall:</strong>
                      <pre style={styles.footerCode}>{activeGuide.uninstall}</pre>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={styles.noGuide}>No installation steps configured for {selectedPlatform.toUpperCase()}</div>
              )}
            </div>
          ) : (
            <div style={styles.noGuide}>Select a tool from the list to display details.</div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 2fr",
    gap: "24px",
    alignItems: "stretch"
  },
  leftPane: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    maxHeight: "600px",
    overflowY: "auto"
  },
  searchRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "var(--bg-input)",
    border: "1px solid var(--border-color)",
    padding: "10px 14px",
    borderRadius: "10px"
  },
  searchInput: {
    background: "transparent",
    border: "none",
    outline: "none",
    color: "var(--text-primary)",
    fontSize: "13px",
    flex: 1
  },
  toolsList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  toolBtn: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid",
    cursor: "pointer",
    transition: "all 0.2s"
  },
  toolBtnName: {
    fontSize: "13px",
    fontWeight: "700",
    color: "var(--text-primary)"
  },
  toolBtnDesc: {
    fontSize: "10px",
    color: "var(--text-muted)",
    marginTop: "2px"
  },
  rightPane: {
    padding: "24px",
    maxHeight: "650px",
    overflowY: "auto"
  },
  guideWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },
  guideHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "16px",
    gap: "12px",
    flexWrap: "wrap"
  },
  platformSelector: {
    display: "flex",
    gap: "6px",
    background: "rgba(255,255,255,0.02)",
    padding: "4px",
    borderRadius: "8px",
    border: "1px solid var(--border-color)"
  },
  platTab: {
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    fontSize: "11px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.2s"
  },
  guideContent: {
    display: "flex",
    flexDirection: "column",
    gap: "18px"
  },
  infoSection: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  sectionTitle: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    fontWeight: "700"
  },
  sectionDesc: {
    fontSize: "13px",
    color: "var(--text-primary)"
  },
  commandChain: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  commandRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#05070e",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    padding: "8px 12px"
  },
  codeSnippet: {
    margin: 0,
    fontFamily: "var(--font-mono)",
    fontSize: "11px",
    color: "var(--primary)",
    overflowX: "auto",
    paddingRight: "10px"
  },
  copyBtn: {
    background: "transparent",
    border: "none",
    cursor: "pointer",
    padding: "6px",
    borderRadius: "4px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  verifyBox: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "rgba(45, 212, 191, 0.05)",
    border: "1px solid rgba(45, 212, 191, 0.15)",
    padding: "10px 14px",
    borderRadius: "8px"
  },
  errorsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  errorItem: {
    background: "rgba(255,255,255,0.01)",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    padding: "12px"
  },
  errorProblem: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "12px",
    color: "var(--text-primary)"
  },
  errorSolution: {
    fontSize: "11px",
    color: "var(--text-secondary)",
    marginTop: "6px",
    paddingLeft: "22px"
  },
  footerInfo: {
    display: "flex",
    gap: "16px",
    borderTop: "1px solid var(--border-color)",
    paddingTop: "16px"
  },
  footerCol: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    fontSize: "11px"
  },
  footerCode: {
    margin: 0,
    background: "#05070e",
    border: "1px solid var(--border-color)",
    borderRadius: "6px",
    padding: "6px 10px",
    fontFamily: "var(--font-mono)",
    fontSize: "10px",
    color: "var(--text-muted)"
  },
  noGuide: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "200px",
    color: "var(--text-muted)",
    fontSize: "13px"
  }
};
