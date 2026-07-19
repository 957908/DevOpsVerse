import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import TerminalSimulator from "./components/TerminalSimulator";
import GitVisualizer from "./components/GitVisualizer";
import DockerVisualizer from "./components/DockerVisualizer";
import KubernetesSimulator from "./components/KubernetesSimulator";
import PipelineAnimator from "./components/PipelineAnimator";
import TerraformPlanner from "./components/TerraformPlanner";
import MonitoringDashboard from "./components/MonitoringDashboard";
import DevSecOpsScanner from "./components/DevSecOpsScanner";
import InstallationAssistant from "./components/InstallationAssistant";
import AiMentor from "./components/AiMentor";
import DailyChallenges from "./components/DailyChallenges";
import InterviewPrep from "./components/InterviewPrep";
import { Award, Star } from "lucide-react";

export default function App() {
  const [currentTab, setTab] = useState("dashboard");
  const [userStats, setUserStats] = useState({
    xp: 0,
    level: 1,
    completed_challenges: [],
    badges: [],
    streak: 0
  });
  const [levelUpAlert, setLevelUpAlert] = useState(false);
  const [unlockedBadge, setUnlockedBadge] = useState("");

  // Load progress from backend on load
  useEffect(() => {
    fetch("http://localhost:8000/api/challenges/progress")
      .then(res => {
        if (!res.ok) throw new Error("API Offline");
        return res.json();
      })
      .then(data => {
        setUserStats(data);
      })
      .catch(() => {
        // Fallback local storage for standalone frontend runs
        const local = localStorage.getItem("devopsverse_progress");
        if (local) {
          setUserStats(JSON.parse(local));
        }
      });
  }, []);

  // Save fallback local storage whenever stats update
  useEffect(() => {
    localStorage.setItem("devopsverse_progress", JSON.stringify(userStats));
  }, [userStats]);

  const handleXpGain = (amount, challengeId = "", badgeUnlocked = "") => {
    fetch("http://localhost:8000/api/challenges/add-xp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount,
        challenge_id: challengeId,
        badge_unlocked: badgeUnlocked
      })
    })
      .then(res => {
        if (!res.ok) throw new Error("API Offline");
        return res.json();
      })
      .then(data => {
        if (data.level > userStats.level) {
          setLevelUpAlert(true);
          setTimeout(() => setLevelUpAlert(false), 4000);
        }
        if (badgeUnlocked && !userStats.badges.includes(badgeUnlocked)) {
          setUnlockedBadge(badgeUnlocked);
          setTimeout(() => setUnlockedBadge(""), 4000);
        }
        setUserStats(data);
      })
      .catch(() => {
        // Standalone local calculations if backend offline
        setUserStats(prev => {
          const nextXp = prev.xp + amount;
          const nextLevel = 1 + Math.floor(nextXp / 200);
          const levelUp = nextLevel > prev.level;
          
          if (levelUp) {
            setLevelUpAlert(true);
            setTimeout(() => setLevelUpAlert(false), 4000);
          }

          const completed = [...prev.completed_challenges];
          if (challengeId && !completed.includes(challengeId)) {
            completed.push(challengeId);
          }

          const badges = [...prev.badges];
          if (badgeUnlocked && !badges.includes(badgeUnlocked)) {
            badges.push(badgeUnlocked);
            setUnlockedBadge(badgeUnlocked);
            setTimeout(() => setUnlockedBadge(""), 4000);
          }

          return {
            xp: nextXp,
            level: nextLevel,
            completed_challenges: completed,
            badges,
            streak: levelUp ? prev.streak + 1 : prev.streak
          };
        });
      });
  };

  const handleResetProgress = () => {
    if (!window.confirm("Are you sure you want to reset all your learning progress and XP?")) return;

    fetch("http://localhost:8000/api/challenges/reset", { method: "POST" })
      .then(res => res.json())
      .then(data => {
        setUserStats(data);
        setTab("dashboard");
      })
      .catch(() => {
        const defaultState = { xp: 0, level: 1, completed_challenges: [], badges: [], streak: 0 };
        setUserStats(defaultState);
        localStorage.setItem("devopsverse_progress", JSON.stringify(defaultState));
        setTab("dashboard");
      });
  };

  // Switch between tab screens
  const renderTabContent = () => {
    switch (currentTab) {
      case "dashboard":
        return <DashboardView userStats={userStats} setTab={setTab} />;
      case "linux":
        return <TerminalSimulator onXpGain={handleXpGain} completedChallenges={userStats.completed_challenges} />;
      case "git":
        return <GitVisualizer onXpGain={handleXpGain} completedChallenges={userStats.completed_challenges} />;
      case "docker":
        return <DockerVisualizer onXpGain={handleXpGain} completedChallenges={userStats.completed_challenges} />;
      case "k8s":
        return <KubernetesSimulator onXpGain={handleXpGain} completedChallenges={userStats.completed_challenges} />;
      case "pipeline":
        return <PipelineAnimator onXpGain={handleXpGain} completedChallenges={userStats.completed_challenges} />;
      case "terraform":
        return <TerraformPlanner onXpGain={handleXpGain} completedChallenges={userStats.completed_challenges} />;
      case "monitoring":
        return <MonitoringDashboard onXpGain={handleXpGain} completedChallenges={userStats.completed_challenges} />;
      case "secops":
        return <DevSecOpsScanner onXpGain={handleXpGain} completedChallenges={userStats.completed_challenges} />;
      case "install":
        return <InstallationAssistant />;
      case "ai":
        return <AiMentor />;
      case "challenges":
        return <DailyChallenges onXpGain={handleXpGain} completedChallenges={userStats.completed_challenges} />;
      case "interview":
        return <InterviewPrep />;
      default:
        return <DashboardView userStats={userStats} setTab={setTab} />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar navigation */}
      <Sidebar 
        currentTab={currentTab} 
        setTab={setTab} 
        userStats={userStats} 
        onReset={handleResetProgress} 
      />
      
      {/* Scrollable central content area */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        <main className="content-pane">
          {renderTabContent()}
        </main>
      </div>

      {/* Notifications overlays */}
      {levelUpAlert && (
        <div style={styles.alertOverlay}>
          <Star size={24} color="#fbbf24" fill="#fbbf24" className="animate-pulse" />
          <div>
            <h4 style={{ color: "#fbbf24", fontWeight: "800" }}>LEVEL UP!</h4>
            <p style={{ fontSize: "11px", color: "white" }}>You reached level {userStats.level}! Keep pushing!</p>
          </div>
        </div>
      )}

      {unlockedBadge && (
        <div style={{ ...styles.alertOverlay, bottom: "90px", borderColor: "var(--secondary)" }}>
          <Award size={24} color="var(--secondary)" />
          <div>
            <h4 style={{ color: "var(--secondary)", fontWeight: "800" }}>BADGE UNLOCKED</h4>
            <p style={{ fontSize: "11px", color: "white" }}><q>{unlockedBadge}</q> added to profile.</p>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  alertOverlay: {
    position: "fixed",
    bottom: "30px",
    right: "30px",
    background: "rgba(13, 20, 38, 0.95)",
    border: "1px solid var(--primary)",
    borderRadius: "12px",
    padding: "16px 20px",
    display: "flex",
    alignItems: "center",
    gap: "14px",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
    zIndex: 100,
    animation: "slideIn 0.3s ease forwards"
  }
};
