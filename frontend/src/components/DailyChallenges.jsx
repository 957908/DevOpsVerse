import React, { useState, useEffect } from "react";
import { Award, CheckCircle2, XCircle, ChevronRight, HelpCircle, Flame } from "lucide-react";

export default function DailyChallenges({ onXpGain, completedChallenges }) {
  const [quizzes, setQuizzes] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedAnsIdx, setSelectedAnsIdx] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Fetch quiz questions from the backend API
  useEffect(() => {
    fetch("http://localhost:8000/api/challenges/quiz")
      .then(res => {
        if (!res.ok) throw new Error("API Offline");
        return res.json();
      })
      .then(data => setQuizzes(data))
      .catch(() => {
        // Local fallback quiz list in case backend is down
        setQuizzes([
          {
            category: "Linux",
            question: "Which command is used to change file ownership in Linux?",
            options: ["chmod", "chown", "chgrp", "usermod"],
            answer_index: 1,
            explanation: "`chown` (change owner) is used to change the user and/or group ownership of a file."
          },
          {
            category: "Docker",
            question: "What does the EXPOSE command do in a Dockerfile?",
            options: ["Publishes port to host", "Documents intended ports", "Binds host directory", "Maps container networks"],
            answer_index: 1,
            explanation: "`EXPOSE` functions purely as documentation. Port mapping must be done at runtime."
          }
        ]);
      });
  }, []);

  const handleAnswerClick = (optIdx) => {
    if (isAnswered) return;
    setSelectedAnsIdx(optIdx);
    setIsAnswered(true);

    const activeQuiz = quizzes[activeIdx];
    const isCorrect = optIdx === activeQuiz.answer_index;
    
    if (isCorrect) {
      const challengeId = `quiz_${activeIdx}`;
      if (!completedChallenges.includes(challengeId)) {
        onXpGain(20, challengeId, activeIdx === quizzes.length - 1 ? "Quiz Master" : "");
      }
    }
  };

  const nextQuiz = () => {
    if (activeIdx < quizzes.length - 1) {
      setActiveIdx(activeIdx + 1);
      setSelectedAnsIdx(null);
      setIsAnswered(false);
    }
  };

  const activeQuiz = quizzes[activeIdx];

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>Daily Linux & DevOps Challenges</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Solve daily questions, test your knowledge against standard specifications, and earn XP towards level up badges.
      </p>

      {activeQuiz ? (
        <div style={styles.container}>
          {/* Question Card */}
          <div className="glass-panel" style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.categoryBadge}>{activeQuiz.category}</span>
              <span style={styles.progressText}>Question {activeIdx + 1} of {quizzes.length}</span>
            </div>

            <h3 style={styles.questionText}>{activeQuiz.question}</h3>

            <div style={styles.optionsList}>
              {activeQuiz.options.map((opt, index) => {
                let border = "var(--border-color)";
                let background = "rgba(255,255,255,0.01)";

                if (isAnswered) {
                  const isThisCorrect = index === activeQuiz.answer_index;
                  const isThisSelected = index === selectedAnsIdx;

                  if (isThisCorrect) {
                    border = "var(--success)";
                    background = "rgba(52, 211, 153, 0.08)";
                  } else if (isThisSelected) {
                    border = "var(--danger)";
                    background = "rgba(239, 68, 68, 0.08)";
                  }
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerClick(index)}
                    disabled={isAnswered}
                    style={{ ...styles.optionBtn, borderColor: border, background }}
                  >
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Answer feedback & Explanation */}
            {isAnswered && (
              <div style={{
                ...styles.feedbackBox,
                borderColor: selectedAnsIdx === activeQuiz.answer_index ? "var(--success)" : "var(--danger)",
                background: selectedAnsIdx === activeQuiz.answer_index ? "rgba(52, 211, 153, 0.04)" : "rgba(239, 68, 68, 0.04)"
              }}>
                <div style={styles.feedbackTitle}>
                  {selectedAnsIdx === activeQuiz.answer_index ? (
                    <span style={{ color: "var(--success)", display: "flex", alignItems: "center", gap: "6px" }}>
                      <CheckCircle2 size={16} /> Correct! (+20 XP)
                    </span>
                  ) : (
                    <span style={{ color: "var(--danger)", display: "flex", alignItems: "center", gap: "6px" }}>
                      <XCircle size={16} /> Incorrect
                    </span>
                  )}
                </div>
                <p style={styles.explanationText}>
                  <strong>Explanation:</strong> {activeQuiz.explanation}
                </p>

                {activeIdx < quizzes.length - 1 && (
                  <button onClick={nextQuiz} style={styles.nextBtn}>
                    <span>Next Question</span>
                    <ChevronRight size={15} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div style={styles.emptyState}>
          <Award size={48} color="var(--text-muted)" />
          <p style={{ color: "var(--text-muted)", marginTop: "12px" }}>Loading daily quiz challenge board...</p>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "800px",
    margin: "0 auto"
  },
  card: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  categoryBadge: {
    fontSize: "11px",
    fontWeight: "700",
    color: "var(--secondary)",
    background: "rgba(45, 212, 191, 0.1)",
    border: "1px solid rgba(45, 212, 191, 0.2)",
    padding: "4px 8px",
    borderRadius: "6px"
  },
  progressText: {
    fontSize: "11px",
    color: "var(--text-muted)"
  },
  questionText: {
    fontSize: "18px",
    color: "var(--text-primary)",
    lineHeight: "1.5"
  },
  optionsList: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  optionBtn: {
    border: "1px solid",
    borderRadius: "8px",
    padding: "14px",
    textAlign: "left",
    color: "var(--text-primary)",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: "600",
    transition: "all 0.2s"
  },
  feedbackBox: {
    border: "1px solid",
    borderRadius: "10px",
    padding: "16px",
    marginTop: "10px",
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  feedbackTitle: {
    fontSize: "14px",
    fontWeight: "700"
  },
  explanationText: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    lineHeight: "1.5"
  },
  nextBtn: {
    background: "var(--primary-dark)",
    color: "white",
    border: "none",
    padding: "10px 16px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "700",
    fontSize: "12px",
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    alignSelf: "flex-end",
    marginTop: "8px"
  },
  emptyState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "200px"
  }
};
