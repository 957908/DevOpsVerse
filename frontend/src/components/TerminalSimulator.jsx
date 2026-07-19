import React, { useState, useRef, useEffect } from "react";
import { VirtualFilesystem } from "../utils/virtualFilesystem";
import { Play, RotateCcw, CheckCircle, HelpCircle, ArrowRight } from "lucide-react";

const LINUX_LESSONS = [
  {
    id: "linux_1",
    title: "1. Directory Creation",
    instruction: "Every project starts somewhere. Use the `mkdir` command to create a new directory named `website` in the current folder.",
    hint: "Type: `mkdir website` and press Enter.",
    validate: (fs) => {
      const node = fs.getNode([...fs.currentPath, "website"]);
      return node && node.isDir;
    },
    xp: 30
  },
  {
    id: "linux_2",
    title: "2. Navigation & File Creation",
    instruction: "Navigate into your newly created `website` directory and create an empty file named `index.html` using the `touch` command.",
    hint: "Commands: `cd website` and then `touch index.html`.",
    validate: (fs) => {
      const node = fs.getNode([...fs.currentPath]);
      const hasHtml = node.children && node.children["index.html"] && !node.children["index.html"].isDir;
      return fs.currentPath.includes("website") && hasHtml;
    },
    xp: 40
  },
  {
    id: "linux_3",
    title: "3. Writing File Contents",
    instruction: "Now, let's write some content into `index.html`. Write the string `'Hello World'` to the file.",
    hint: "Use echo redirect: `echo \"Hello World\" > index.html`.",
    validate: (fs) => {
      const parent = fs.getNode(fs.currentPath);
      const file = parent.children && parent.children["index.html"];
      return file && file.content && file.content.includes("Hello World");
    },
    xp: 40
  },
  {
    id: "linux_4",
    title: "4. Managing File Permissions",
    instruction: "Secure your work. Change the permissions of `index.html` so the owner can read/write/execute, but others have no permissions (chmod mode `700`).",
    hint: "Run: `chmod 700 index.html`",
    validate: (fs) => {
      const parent = fs.getNode(fs.currentPath);
      const file = parent.children && parent.children["index.html"];
      return file && file.permissions === "700";
    },
    xp: 50
  }
];

export default function TerminalSimulator({ onXpGain, completedChallenges }) {
  const [fs, setFs] = useState(new VirtualFilesystem());
  const [currentLessonIdx, setLessonIdx] = useState(0);
  const [terminalHistory, setHistory] = useState([
    "DevOpsVerse Linux Simulator [Version 1.0.0]",
    "(c) 2026 DevOpsVerse. All rights reserved.",
    "Type 'ls' to view files, 'cd' to change folders, 'mkdir' to create directory.",
    ""
  ]);
  const [inputValue, setInputValue] = useState("");
  const [lessonSuccess, setLessonSuccess] = useState(false);
  const [showHint, setShowHint] = useState(false);
  
  const terminalEndRef = useRef(null);
  const inputRef = useRef(null);

  const activeLesson = LINUX_LESSONS[currentLessonIdx];
  const isAlreadyCompleted = completedChallenges.includes(activeLesson.id);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [terminalHistory]);

  const handleCommandSubmit = (e) => {
    e.preventDefault();
    const command = inputValue.trim();
    if (!command) return;

    // Append user input to terminal history
    const promptPrefix = `ubuntu@devopsverse:${fs.getPathString()}$ `;
    let newHistory = [...terminalHistory, promptPrefix + command];

    // Execute in virtual file system
    const result = fs.execute(command);
    if (result) {
      newHistory = [...newHistory, ...result.split("\n")];
    }
    
    // Add spacer line
    newHistory.push("");

    setHistory(newHistory);
    setInputValue("");

    // Trigger state check for validation
    const passed = activeLesson.validate(fs);
    if (passed && !lessonSuccess) {
      setLessonSuccess(true);
      if (!isAlreadyCompleted) {
        onXpGain(activeLesson.xp, activeLesson.id, currentLessonIdx === LINUX_LESSONS.length - 1 ? "Linux Expert" : "");
      }
    }
  };

  const nextLesson = () => {
    if (currentLessonIdx < LINUX_LESSONS.length - 1) {
      setLessonIdx(currentLessonIdx + 1);
      setLessonSuccess(false);
      setShowHint(false);
      // Don't fully reset filesystem, keep state to allow building on top of previous lessons
    }
  };

  const restartFileSystem = () => {
    setFs(new VirtualFilesystem());
    setLessonSuccess(false);
    setShowHint(false);
    setHistory([
      "Virtual File System reset.",
      "Type 'ls' to view files, 'cd' to change folders, 'mkdir' to create directory.",
      ""
    ]);
  };

  const focusInput = () => {
    if (inputRef.current) inputRef.current.focus();
  };

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>Linux Academy</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Learn Linux commands interactively in a stateful mock sandbox. Practice creating files, managing directories, and setting permissions.
      </p>

      <div style={styles.grid}>
        {/* Left Side: Lesson Instructions */}
        <div className="glass-panel" style={styles.instructionsPanel}>
          <div style={styles.panelHeader}>
            <span style={styles.badge}>Lesson {currentLessonIdx + 1} of {LINUX_LESSONS.length}</span>
            <span style={styles.xpText}>+{activeLesson.xp} XP</span>
          </div>

          <h3 style={styles.lessonTitle}>{activeLesson.title}</h3>
          <p style={styles.lessonBody}>{activeLesson.instruction}</p>

          {/* Action buttons */}
          <div style={styles.actions}>
            <button 
              onClick={() => setShowHint(!showHint)} 
              style={styles.hintBtn}
            >
              <HelpCircle size={16} />
              <span>{showHint ? "Hide Hint" : "Need a Hint?"}</span>
            </button>
            
            <button 
              onClick={restartFileSystem} 
              style={styles.resetBtn}
            >
              <RotateCcw size={16} />
              <span>Reset Filesystem</span>
            </button>
          </div>

          {showHint && (
            <div style={styles.hintBox}>
              <strong>💡 Tip:</strong> {activeLesson.hint}
            </div>
          )}

          {/* Completion Status */}
          {lessonSuccess && (
            <div style={styles.successCard}>
              <CheckCircle size={24} color="var(--success)" />
              <div style={{ flex: 1 }}>
                <h4 style={{ color: "var(--success)" }}>Exercise Complete!</h4>
                <p style={{ fontSize: "12px", color: "var(--text-secondary)" }}>You've successfully validated the exercise rules.</p>
              </div>
              {currentLessonIdx < LINUX_LESSONS.length - 1 ? (
                <button onClick={nextLesson} style={styles.nextBtn}>
                  <span>Next Lesson</span>
                  <ArrowRight size={16} />
                </button>
              ) : (
                <div style={styles.completedBadge}>🎉 Academy Finished!</div>
              )}
            </div>
          )}
        </div>

        {/* Right Side: Virtual Shell */}
        <div style={styles.terminalContainer} onClick={focusInput}>
          <div className="terminal-header">
            <div className="terminal-buttons">
              <span className="t-btn t-red" />
              <span className="t-btn t-yellow" />
              <span className="t-btn t-green" />
            </div>
            <span style={{ fontSize: "11px", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
              ubuntu@devopsverse: {fs.getPathString()}
            </span>
          </div>
          
          <div className="terminal-body">
            {terminalHistory.map((line, idx) => (
              <div key={idx} style={{ whiteSpace: "pre-wrap" }}>
                {/* Apply styling to prompt path */}
                {line.startsWith("ubuntu@devopsverse") ? (
                  <span>
                    <span style={{ color: "var(--success)" }}>ubuntu@devopsverse</span>
                    <span style={{ color: "var(--text-primary)" }}>:</span>
                    <span style={{ color: "var(--accent)" }}>{line.split("$")[0].split(":")[1]}</span>
                    <span style={{ color: "var(--text-primary)" }}>$ {line.substring(line.indexOf("$") + 2)}</span>
                  </span>
                ) : (
                  line
                )}
              </div>
            ))}
            
            {/* Input terminal line */}
            <form onSubmit={handleCommandSubmit} style={styles.inputForm}>
              <span style={{ color: "var(--success)" }}>ubuntu@devopsverse</span>
              <span style={{ color: "var(--text-primary)" }}>:</span>
              <span style={{ color: "var(--accent)" }}>{fs.getPathString()}</span>
              <span style={{ color: "var(--text-primary)", marginRight: "8px" }}>$</span>
              
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                style={styles.terminalInput}
                autoFocus
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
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
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1.2fr",
    gap: "24px",
    alignItems: "start"
  },
  instructionsPanel: {
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px"
  },
  panelHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  badge: {
    fontSize: "11px",
    fontWeight: "700",
    textTransform: "uppercase",
    background: "rgba(255,255,255,0.05)",
    padding: "4px 8px",
    borderRadius: "6px",
    border: "1px solid var(--border-color)",
    color: "var(--accent)"
  },
  xpText: {
    fontSize: "12px",
    fontWeight: "700",
    color: "var(--secondary)"
  },
  lessonTitle: {
    fontSize: "20px",
    color: "var(--text-primary)"
  },
  lessonBody: {
    fontSize: "14px",
    color: "var(--text-secondary)",
    lineHeight: "1.6"
  },
  actions: {
    display: "flex",
    gap: "12px",
    marginTop: "8px"
  },
  hintBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(251, 191, 36, 0.08)",
    border: "1px solid rgba(251, 191, 36, 0.2)",
    color: "#fbbf24",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600"
  },
  resetBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid var(--border-color)",
    color: "var(--text-secondary)",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600"
  },
  hintBox: {
    background: "rgba(10, 15, 30, 0.5)",
    border: "1px dashed rgba(251, 191, 36, 0.3)",
    borderRadius: "8px",
    padding: "12px",
    fontSize: "13px",
    color: "#fbbf24"
  },
  successCard: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    background: "rgba(52, 211, 153, 0.08)",
    border: "1px solid rgba(52, 211, 153, 0.2)",
    borderRadius: "12px",
    padding: "16px",
    marginTop: "8px"
  },
  nextBtn: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    background: "var(--primary-dark)",
    color: "white",
    border: "none",
    padding: "8px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "12px"
  },
  completedBadge: {
    fontSize: "12px",
    fontWeight: "700",
    color: "var(--secondary)",
    background: "rgba(45, 212, 191, 0.1)",
    border: "1px solid rgba(45, 212, 191, 0.2)",
    padding: "6px 12px",
    borderRadius: "8px"
  },
  terminalContainer: {
    fontFamily: "var(--font-mono)",
    background: "#05070e",
    border: "1px solid #1e293b",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.5)",
    display: "flex",
    flexDirection: "column",
    cursor: "text"
  },
  inputForm: {
    display: "flex",
    alignItems: "center",
    width: "100%"
  },
  terminalInput: {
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
