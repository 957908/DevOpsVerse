import React from "react";
import { 
  Terminal, GitBranch, Box, Server, Cpu, Play, Eye, ShieldCheck, 
  Download, MessageSquare, Award, Flame, LogOut, Compass, FileCode2
} from "lucide-react";

export default function Sidebar({ currentTab, setTab, userStats, onReset }) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Compass },
    { id: "linux", label: "Linux Academy", icon: Terminal },
    { id: "git", label: "Git Playground", icon: GitBranch },
    { id: "docker", label: "Docker Hub", icon: Box },
    { id: "k8s", label: "Kubernetes Cluster", icon: Server },
    { id: "pipeline", label: "CI/CD Pipelines", icon: Play },
    { id: "terraform", label: "Terraform IaC", icon: FileCode2 },
    { id: "monitoring", label: "Monitoring Metrics", icon: Cpu },
    { id: "secops", label: "DevSecOps Scan", icon: ShieldCheck },
    { id: "install", label: "Installation Guide", icon: Download },
    { id: "ai", label: "AI Mentor Chat", icon: MessageSquare },
    { id: "challenges", label: "Daily Challenges", icon: Award },
    { id: "interview", label: "Interview Prep", icon: Flame }
  ];

  const progressPercentage = Math.min(((userStats.xp % 200) / 200) * 100, 100);

  return (
    <div style={styles.sidebar}>
      {/* Platform Title */}
      <div style={styles.logoContainer}>
        <span style={styles.logoEmoji}>🚀</span>
        <div>
          <h2 style={styles.logoText}>DevOpsVerse</h2>
          <span style={styles.logoSubtext}>Virtual DevOps Mentor</span>
        </div>
      </div>

      {/* User Stats Card */}
      <div style={styles.statsCard}>
        <div style={styles.statsHeader}>
          <span style={styles.levelBadge}>Lvl {userStats.level}</span>
          <div style={styles.streakContainer}>
            <Flame size={16} color="#fbbf24" fill="#fbbf24" />
            <span style={styles.streakCount}>{userStats.streak} day streak</span>
          </div>
        </div>
        <div style={styles.progressContainer}>
          <div style={styles.progressLabel}>
            <span>XP Progress</span>
            <span>{userStats.xp % 200} / 200 XP</span>
          </div>
          <div style={styles.progressBarBg}>
            <div style={{ ...styles.progressBarFill, width: `${progressPercentage}%` }}></div>
          </div>
        </div>
        
        {/* Badges Container */}
        {userStats.badges.length > 0 && (
          <div style={styles.badgesWrapper}>
            <span style={styles.badgesTitle}>Badges Unlocked:</span>
            <div style={styles.badgeList}>
              {userStats.badges.map((b, i) => (
                <div key={i} style={styles.badgeIcon} title={b}>
                  🏆 {b}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation List */}
      <div style={styles.menuContainer}>
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              style={{
                ...styles.menuItem,
                ...(isActive ? styles.menuItemActive : {})
              }}
            >
              <Icon size={18} color={isActive ? "#a78bfa" : "#9ca3af"} />
              <span style={{ marginLeft: "12px", fontWeight: isActive ? "600" : "400" }}>{item.label}</span>
              {isActive && <div style={styles.activeDot} />}
            </button>
          );
        })}
      </div>

      {/* Footer Reset Action */}
      <button onClick={onReset} style={styles.resetBtn}>
        <LogOut size={16} />
        <span>Reset Progress</span>
      </button>
    </div>
  );
}

const styles = {
  sidebar: {
    width: "300px",
    background: "rgba(11, 16, 31, 0.95)",
    borderRight: "1px solid rgba(255, 255, 255, 0.06)",
    display: "flex",
    flexDirection: "column",
    padding: "24px",
    minHeight: "100vh",
    position: "sticky",
    top: 0
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "24px"
  },
  logoEmoji: {
    fontSize: "32px"
  },
  logoText: {
    fontSize: "20px",
    fontWeight: "800",
    letterSpacing: "-0.5px",
    background: "linear-gradient(135deg, #a78bfa, #2dd4bf)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent"
  },
  logoSubtext: {
    fontSize: "12px",
    color: "#6b7280",
    fontWeight: "500"
  },
  statsCard: {
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    borderRadius: "14px",
    padding: "16px",
    marginBottom: "20px"
  },
  statsHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px"
  },
  levelBadge: {
    background: "rgba(139, 92, 246, 0.2)",
    color: "#a78bfa",
    fontSize: "12px",
    fontWeight: "700",
    padding: "4px 8px",
    borderRadius: "6px",
    border: "1px solid rgba(139, 92, 246, 0.3)"
  },
  streakContainer: {
    display: "flex",
    alignItems: "center",
    gap: "4px"
  },
  streakCount: {
    fontSize: "12px",
    fontWeight: "600",
    color: "#fbbf24"
  },
  progressContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "6px"
  },
  progressLabel: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "11px",
    color: "#9ca3af",
    fontWeight: "500"
  },
  progressBarBg: {
    height: "6px",
    background: "rgba(255, 255, 255, 0.08)",
    borderRadius: "3px",
    overflow: "hidden"
  },
  progressBarFill: {
    height: "100%",
    background: "linear-gradient(90deg, #8b5cf6, #2dd4bf)",
    borderRadius: "3px",
    transition: "width 0.4s ease"
  },
  badgesWrapper: {
    marginTop: "12px",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    paddingTop: "10px"
  },
  badgesTitle: {
    fontSize: "11px",
    color: "#6b7280",
    display: "block",
    marginBottom: "6px"
  },
  badgeList: {
    display: "flex",
    flexWrap: "wrap",
    gap: "6px"
  },
  badgeIcon: {
    fontSize: "10px",
    background: "rgba(255, 255, 255, 0.05)",
    padding: "3px 6px",
    borderRadius: "4px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    color: "#f3f4f6",
    fontWeight: "600"
  },
  menuContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    flex: 1,
    overflowY: "auto",
    paddingRight: "4px"
  },
  menuItem: {
    display: "flex",
    alignItems: "center",
    padding: "10px 12px",
    borderRadius: "10px",
    background: "transparent",
    border: "none",
    color: "#9ca3af",
    fontSize: "13px",
    textAlign: "left",
    cursor: "pointer",
    transition: "all 0.2s ease",
    position: "relative"
  },
  menuItemActive: {
    background: "rgba(139, 92, 246, 0.08)",
    color: "#f3f4f6"
  },
  activeDot: {
    position: "absolute",
    right: "12px",
    width: "6px",
    height: "6px",
    background: "#2dd4bf",
    borderRadius: "50%",
    boxShadow: "0 0 8px #2dd4bf"
  },
  resetBtn: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    background: "rgba(239, 68, 68, 0.08)",
    border: "1px solid rgba(239, 68, 68, 0.2)",
    color: "#f87171",
    padding: "10px",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
    transition: "all 0.2s ease",
    marginTop: "20px"
  }
};
