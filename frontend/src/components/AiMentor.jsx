import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Bot, User, CornerDownLeft, Sparkles, HelpCircle } from "lucide-react";

export default function AiMentor() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am your AI DevOps Mentor. Ask me any questions about Linux commands, Docker containers, Kubernetes scheduling, or CI/CD pipelines. \n\nHow can I help you learn today?"
    }
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const chatEndRef = useRef(null);

  const samplePrompts = [
    "What is Docker?",
    "Difference between Pod and Container?",
    "Explain Kubernetes.",
    "Generate YAML",
    "Debug Jenkins"
  ];

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSendMessage = (messageText) => {
    if (!messageText.trim() || isSending) return;

    const userMsg = { sender: "user", text: messageText };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsSending(true);

    fetch("http://localhost:8000/api/ai/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: messageText })
    })
      .then(res => {
        if (!res.ok) throw new Error("API Offline");
        return res.json();
      })
      .then(data => {
        setMessages(prev => [...prev, { sender: "bot", text: data.reply }]);
        setIsSending(false);
      })
      .catch(() => {
        // Fallback default response in case backend server is down during local testing
        setMessages(prev => [...prev, {
          sender: "bot",
          text: "I am having trouble connecting to the backend. Please ensure the FastAPI server is running (`python -m uvicorn backend.main:app` on port 8000) or check your API network configuration. \n\nTry checking terms like **Docker** or **Kubernetes** to see fallbacks."
        }]);
        setIsSending(false);
      });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>AI DevOps Mentor</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Ask questions, generate configuration manifests, troubleshoot logs, and learn architectural concepts with your virtual mentor.
      </p>

      <div style={styles.grid}>
        {/* Chat dialogue window */}
        <div className="glass-panel" style={styles.chatPanel}>
          <div style={styles.chatHeader}>
            <Bot size={18} color="var(--primary)" />
            <span style={{ fontSize: "14px", fontWeight: "700" }}>Mentor Session (AI Active)</span>
          </div>

          <div style={styles.messagesBox}>
            {messages.map((m, idx) => {
              const isBot = m.sender === "bot";
              return (
                <div key={idx} style={{ 
                  ...styles.msgRow, 
                  justifyContent: isBot ? "flex-start" : "flex-end" 
                }}>
                  {isBot && (
                    <div style={styles.botIcon}>
                      <Bot size={14} color="white" />
                    </div>
                  )}
                  <div style={{
                    ...styles.bubble,
                    background: isBot ? "rgba(255, 255, 255, 0.02)" : "var(--primary-dark)",
                    borderColor: isBot ? "var(--border-color)" : "transparent",
                    color: isBot ? "var(--text-primary)" : "white"
                  }}>
                    {/* Render message formatting */}
                    <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.6" }}>
                      {m.text}
                    </div>
                  </div>
                  {!isBot && (
                    <div style={styles.userIcon}>
                      <User size={14} color="white" />
                    </div>
                  )}
                </div>
              );
            })}
            
            {isSending && (
              <div style={styles.msgRow}>
                <div style={styles.botIcon}>
                  <Bot size={14} color="white" />
                </div>
                <div style={styles.thinkingBubble}>
                  <span className="cursor-blink">●</span>
                  <span className="cursor-blink" style={{ animationDelay: "0.2s" }}>●</span>
                  <span className="cursor-blink" style={{ animationDelay: "0.4s" }}>●</span>
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Form input fields */}
          <form onSubmit={handleFormSubmit} style={styles.inputForm}>
            <input
              type="text"
              placeholder="Ask a question (e.g. 'Difference between Pod and Container?')"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isSending}
              style={styles.chatInput}
            />
            <button type="submit" disabled={isSending} style={styles.sendBtn}>
              <Send size={15} color="white" />
            </button>
          </form>
        </div>

        {/* Quick Suggestion Box */}
        <div className="glass-panel" style={styles.suggestionPanel}>
          <h3 style={styles.panelTitle}>
            <Sparkles size={16} color="var(--secondary)" />
            <span>Suggested DevOps Prompts</span>
          </h3>
          <p style={{ fontSize: "12px", color: "var(--text-secondary)", marginBottom: "14px" }}>
            Click on any query below to test the AI Mentor's technical responses.
          </p>

          <div style={styles.suggestionsContainer}>
            {samplePrompts.map((p, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(p)}
                style={styles.suggestBtn}
              >
                <span>{p}</span>
                <CornerDownLeft size={12} color="var(--text-muted)" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr",
    gap: "24px",
    alignItems: "stretch"
  },
  chatPanel: {
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    height: "500px"
  },
  chatHeader: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderBottom: "1px solid var(--border-color)",
    paddingBottom: "12px",
    marginBottom: "12px"
  },
  messagesBox: {
    flex: 1,
    overflowY: "auto",
    paddingRight: "10px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    marginBottom: "12px"
  },
  msgRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "10px"
  },
  botIcon: {
    background: "var(--primary-dark)",
    width: "26px",
    height: "26px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "4px"
  },
  userIcon: {
    background: "var(--secondary)",
    width: "26px",
    height: "26px",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: "4px"
  },
  bubble: {
    border: "1px solid",
    borderRadius: "12px",
    padding: "10px 14px",
    fontSize: "13px",
    maxWidth: "80%"
  },
  thinkingBubble: {
    background: "rgba(255,255,255,0.01)",
    border: "1px solid var(--border-color)",
    borderRadius: "12px",
    padding: "10px 14px",
    fontSize: "12px",
    color: "var(--text-muted)",
    display: "flex",
    gap: "4px"
  },
  inputForm: {
    display: "flex",
    gap: "8px",
    background: "var(--bg-input)",
    border: "1px solid var(--border-color)",
    padding: "8px 12px",
    borderRadius: "10px"
  },
  chatInput: {
    flex: 1,
    background: "transparent",
    border: "none",
    outline: "none",
    color: "var(--text-primary)",
    fontSize: "13px"
  },
  sendBtn: {
    background: "var(--primary-dark)",
    border: "none",
    width: "32px",
    height: "32px",
    borderRadius: "6px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  suggestionPanel: {
    padding: "20px",
    maxHeight: "500px",
    overflowY: "auto"
  },
  panelTitle: {
    fontSize: "16px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "8px"
  },
  suggestionsContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "10px"
  },
  suggestBtn: {
    background: "rgba(255,255,255,0.01)",
    border: "1px solid var(--border-color)",
    borderRadius: "8px",
    padding: "12px",
    textAlign: "left",
    color: "var(--text-primary)",
    cursor: "pointer",
    fontSize: "12px",
    fontWeight: "600",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    transition: "all 0.2s"
  }
};
const customStyles = `
@keyframes blink {
  50% { opacity: 0; }
}
.cursor-blink {
  animation: blink 1s step-end infinite;
}
`;
