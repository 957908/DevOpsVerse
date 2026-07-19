import React, { useState, useRef, useEffect } from "react";
import { GitState } from "../utils/gitState";
import { HelpCircle, RotateCcw, CheckCircle, ArrowRight } from "lucide-react";

const GIT_LESSONS = [
  {
    id: "git_1",
    title: "1. Initializing Git",
    instruction: "Initialize an empty Git repository to start tracking files in your project directory.",
    hint: "Type: `git init` and press Enter.",
    validate: (git) => git.initialized,
    xp: 20
  },
  {
    id: "git_2",
    title: "2. Staging & Committing",
    instruction: "First stage all files in the working directory using `git add .`, then commit them with a message 'Initial commit'.",
    hint: "Commands: `git add .` then `git commit -m \"Initial commit\"`.",
    validate: (git) => git.commits.length > 0 && git.commits[0].message.toLowerCase().includes("initial"),
    xp: 30
  },
  {
    id: "git_3",
    title: "3. Branching",
    instruction: "Create and checkout a new branch named `feature` to work on code modifications in isolation.",
    hint: "Use: `git checkout -b feature` or `git branch feature` followed by `git checkout feature`.",
    validate: (git) => git.branches.includes("feature") && git.currentBranch === "feature",
    xp: 30
  },
  {
    id: "git_4",
    title: "4. Committing on Feature & Merging",
    instruction: "While on the `feature` branch, make a commit (stage and commit style.css with `git add style.css` and `git commit -m \"Add style\"`). Then, switch back to `main` and merge your `feature` branch.",
    hint: "1) `git add style.css` -> 2) `git commit -m \"Add style\"` -> 3) `git checkout main` -> 4) `git merge feature`",
    validate: (git) => {
      // Must be on main branch and have a merge commit
      const hasMerge = git.commits.some(c => c.message.toLowerCase().includes("merge") && c.branch === "main");
      return git.currentBranch === "main" && hasMerge;
    },
    xp: 50
  }
];

export default function GitVisualizer({ onXpGain, completedChallenges }) {
  const [git, setGit] = useState(new GitState());
  const [lessonIdx, setLessonIdx] = useState(0);
  const [history, setHistory] = useState([
    "DevOpsVerse Git Playground [Version 1.0.0]",
    "Type 'git init' to begin learning Git version control.",
    ""
  ]);
  const [inputVal, setInputVal] = useState("");
  const [success, setSuccess] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  
  const terminalEndRef = useRef(null);
  const inputRef = useRef(null);
  const activeLesson = GIT_LESSONS[lessonIdx];
  const isCompleted = completedChallenges.includes(activeLesson.id);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [history]);

  const handleCommandSubmit = (e) => {
    e.preventDefault();
    const command = inputVal.trim();
    if (!command) return;

    const promptStr = `ubuntu@devopsverse:~/projects/devopsverse$ `;
    let nextHistory = [...history, promptStr + command];

    // Execute in git engine
    const output = git.execute(command);
    if (output) {
      nextHistory = [...nextHistory, ...output.split("\n")];
    }
    nextHistory.push("");

    setHistory(nextHistory);
    setInputVal("");

    // Force React re-render of git state
    const newGit = Object.assign(Object.create(Object.getPrototypeOf(git)), git);
    setGit(newGit);

    // Validate
    if (activeLesson.validate(newGit) && !success) {
      setSuccess(true);
      if (!isCompleted) {
        onXpGain(activeLesson.xp, activeLesson.id, lessonIdx === GIT_LESSONS.length - 1 ? "Git Master" : "");
      }
    }
  };

  const nextLesson = () => {
    if (lessonIdx < GIT_LESSONS.length - 1) {
      setLessonIdx(lessonIdx + 1);
      setSuccess(false);
      setHintOpen(false);
    }
  };

  const resetGitRepo = () => {
    setGit(new GitState());
    setSuccess(false);
    setHintOpen(false);
    setHistory([
      "Git repository reset.",
      "Type 'git init' to start.",
      ""
    ]);
  };

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>Git Playground</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Type Git commands and watch the live commit graph update below in real-time. Understand branches, HEAD refs, and merge states.
      </p>

      <div style={styles.layout}>
        {/* Left pane: instructions and visual graph */}
        <div style={styles.leftPane}>
          <div className="glass-panel" style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.lessonTag}>Git Module {lessonIdx + 1}</span>
              <span style={styles.xpTag}>+{activeLesson.xp} XP</span>
            </div>
            <h3 style={styles.lessonTitle}>{activeLesson.title}</h3>
            <p style={styles.lessonDesc}>{activeLesson.instruction}</p>

            <div style={styles.btnRow}>
              <button onClick={() => setHintOpen(!hintOpen)} style={styles.hintBtn}>
                <HelpCircle size={15} />
                <span>{hintOpen ? "Hide Hint" : "Hint"}</span>
              </button>
              <button onClick={resetGitRepo} style={styles.resetBtn}>
                <RotateCcw size={15} />
                <span>Reset Repo</span>
              </button>
            </div>

            {hintOpen && (
              <div style={styles.hintText}>
                <strong>Tip:</strong> {activeLesson.hint}
              </div>
            )}

            {success && (
              <div style={styles.successBox}>
                <CheckCircle size={20} color="var(--success)" />
                <div style={{ flex: 1 }}>
                  <h4 style={{ color: "var(--success)" }}>Exercise Passed!</h4>
                  <p style={{ fontSize: "11px", color: "var(--text-secondary)" }}>Great job, you met the repository criteria.</p>
                </div>
                {lessonIdx < GIT_LESSONS.length - 1 ? (
                  <button onClick={nextLesson} style={styles.nextBtn}>
                    <span>Next</span>
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <div style={styles.badge}>🎉 Git Completed!</div>
                )}
              </div>
            )}
          </div>

          {/* Visual Commit Graph */}
          <div className="glass-panel" style={{ ...styles.card, flex: 1 }}>
            <h3 style={{ fontSize: "16px", marginBottom: "14px" }}>Live Git Commit History Graph</h3>
            {!git.initialized ? (
              <div style={styles.emptyGraph}>
                <span style={{ fontSize: "28px", marginBottom: "8px" }}>📦</span>
                <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Git repository not initialized. Run `git init` in the terminal to start tracking.</p>
              </div>
            ) : git.commits.length === 0 ? (
              <div style={styles.emptyGraph}>
                <span style={{ fontSize: "28px", marginBottom: "8px" }}>🌳</span>
                <p style={{ color: "var(--text-secondary)", fontSize: "13px" }}>Repository is initialized. Staged files: {git.staged.length}.</p>
                <p style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "4px" }}>Commit changes using `git commit -m "your message"` to draw nodes.</p>
              </div>
            ) : (
              <div style={styles.graphContainer}>
                {git.commits.map((c, i) => {
                  const isMerge = c.message.toLowerCase().includes("merge");
                  const nodeColor = c.branch === "main" ? "var(--secondary)" : "var(--primary)";
                  return (
                    <div key={c.id} style={styles.commitNodeWrapper}>
                      {/* Commit Circle */}
                      <div style={styles.nodeLineContainer}>
                        <div style={{ ...styles.nodeCircle, backgroundColor: nodeColor, boxShadow: `0 0 10px ${nodeColor}` }} />
                        {i < git.commits.length - 1 && <div style={styles.nodeConnector} />}
                      </div>

                      {/* Commit details */}
                      <div style={styles.nodeDetails}>
                        <div style={styles.nodeMeta}>
                          <span style={styles.commitHash}>{c.id}</span>
                          <span style={{ ...styles.branchTag, color: nodeColor }}>({c.branch})</span>
                          {git.headCommit && git.headCommit.id === c.id && (
                            <span style={styles.headTag}>HEAD</span>
                          )}
                        </div>
                        <div style={styles.commitMsg}>{c.message}</div>
                        <div style={styles.commitTime}>timestamp: {c.timestamp}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right pane: Terminal Shell */}
        <div style={styles.terminal} onClick={() => inputRef.current && inputRef.current.focus()}>
          <div className="terminal-header">
            <div className="terminal-buttons">
              <span className="t-btn t-red" />
              <span className="t-btn t-yellow" />
              <span className="t-btn t-green" />
            </div>
            <span style={{ fontSize: "11px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
              ubuntu@devopsverse: ~/projects/devopsverse ({git.currentBranch})
            </span>
          </div>

          <div className="terminal-body">
            {history.map((line, idx) => (
              <div key={idx} style={{ whiteSpace: "pre-wrap" }}>
                {line.startsWith("ubuntu@devopsverse") ? (
                  <span>
                    <span style={{ color: "var(--success)" }}>ubuntu@devopsverse</span>
                    <span style={{ color: "var(--text-primary)" }}>:</span>
                    <span style={{ color: "var(--accent)" }}>~/projects/devopsverse</span>
                    <span style={{ color: "var(--text-primary)" }}>$ {line.substring(line.indexOf("$") + 2)}</span>
                  </span>
                ) : (
                  line
                )}
              </div>
            ))}

            <form onSubmit={handleCommandSubmit} style={styles.inputForm}>
              <span style={{ color: "var(--success)" }}>ubuntu@devopsverse</span>
              <span style={{ color: "var(--text-primary)" }}>:</span>
              <span style={{ color: "var(--accent)" }}>~/projects/devopsverse</span>
              <span style={{ color: "var(--text-primary)", marginRight: "8px" }}>$</span>

              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                style={styles.inputBox}
                autoFocus
                autoComplete="off"
                spellCheck="false"
              />
            </form>
            <div ref={terminalEndRef} />
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: {
    display: "grid",
    gridTemplateColumns: "1fr 1.2fr",
    gap: "24px",
    alignItems: "stretch"
  },
  leftPane: {
    display: "flex",
    flexDirection: "column",
    gap: "24px"
  },
  card: {
    padding: "20px"
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px"
  },
  lessonTag: {
    fontSize: "11px",
    background: "rgba(139, 92, 246, 0.15)",
    color: "var(--primary)",
    fontWeight: "700",
    padding: "4px 8px",
    borderRadius: "6px",
    border: "1px solid rgba(139, 92, 246, 0.2)"
  },
  xpTag: {
    fontSize: "11px",
    color: "var(--secondary)",
    fontWeight: "700"
  },
  lessonTitle: {
    fontSize: "18px",
    marginBottom: "8px"
  },
  lessonDesc: {
    fontSize: "13px",
    color: "var(--text-secondary)",
    lineHeight: "1.5",
    marginBottom: "16px"
  },
  btnRow: {
    display: "flex",
    gap: "10px",
    marginBottom: "10px"
  },
  hintBtn: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    background: "rgba(251, 191, 36, 0.08)",
    border: "1px solid rgba(251, 191, 36, 0.2)",
    color: "#fbbf24",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600"
  },
  resetBtn: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid var(--border-color)",
    color: "var(--text-secondary)",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600"
  },
  hintText: {
    background: "rgba(10, 15, 30, 0.4)",
    border: "1px dashed rgba(251, 191, 36, 0.25)",
    padding: "10px",
    borderRadius: "8px",
    fontSize: "12px",
    color: "#fbbf24",
    marginTop: "10px"
  },
  successBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "rgba(52, 211, 153, 0.08)",
    border: "1px solid rgba(52, 211, 153, 0.15)",
    padding: "12px",
    borderRadius: "10px",
    marginTop: "12px"
  },
  nextBtn: {
    background: "var(--primary-dark)",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "4px"
  },
  badge: {
    fontSize: "11px",
    color: "var(--secondary)",
    fontWeight: "700"
  },
  emptyGraph: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "140px",
    textAlign: "center",
    padding: "0 20px"
  },
  graphContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    maxHeight: "220px",
    overflowY: "auto",
    paddingRight: "6px"
  },
  commitNodeWrapper: {
    display: "flex",
    gap: "16px",
    alignItems: "flex-start"
  },
  nodeLineContainer: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    position: "relative",
    height: "100%",
    paddingTop: "6px"
  },
  nodeCircle: {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    zIndex: 2
  },
  nodeConnector: {
    width: "2px",
    height: "36px",
    background: "rgba(255, 255, 255, 0.15)",
    position: "absolute",
    top: "12px",
    zIndex: 1
  },
  nodeDetails: {
    display: "flex",
    flexDirection: "column",
    gap: "2px"
  },
  nodeMeta: {
    display: "flex",
    alignItems: "center",
    gap: "6px"
  },
  commitHash: {
    fontFamily: "var(--font-mono)",
    fontSize: "11px",
    color: "var(--text-muted)"
  },
  branchTag: {
    fontSize: "11px",
    fontWeight: "700"
  },
  headTag: {
    background: "rgba(248, 113, 113, 0.2)",
    border: "1px solid rgba(248, 113, 113, 0.4)",
    color: "var(--danger)",
    fontSize: "9px",
    fontWeight: "700",
    padding: "1px 4px",
    borderRadius: "3px"
  },
  commitMsg: {
    fontSize: "13px",
    color: "var(--text-primary)",
    fontWeight: "500"
  },
  commitTime: {
    fontSize: "10px",
    color: "var(--text-muted)"
  },
  terminal: {
    background: "#05070e",
    border: "1px solid #1e293b",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: "450px"
  },
  inputForm: {
    display: "flex",
    alignItems: "center"
  },
  inputBox: {
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#f3f4f6",
    fontFamily: "var(--font-mono)",
    fontSize: "13px",
    flex: 1,
    caretColor: "#a78bfa"
  }
};
