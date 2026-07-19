import React, { useState, useEffect } from "react";
import { Search, Flame, HelpCircle, Eye, RefreshCw } from "lucide-react";

export default function InterviewPrep() {
  const [cards, setCards] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchVal, setSearchVal] = useState("");
  const [flippedCards, setFlippedCards] = useState({});

  useEffect(() => {
    fetch("http://localhost:8000/api/docs/interview")
      .then(res => {
        if (!res.ok) throw new Error("API Offline");
        return res.json();
      })
      .then(data => setCards(data))
      .catch(() => {
        // Fallback interview questions in case backend is offline
        setCards([
          {
            category: "Linux",
            question: "What is the difference between hard links and soft links?",
            answer: "A Hard Link directly points to the physical inode of a file and shares the same inode number. It cannot span filesystems. A Soft Link (Symbolic Link) points to the file path (like a shortcut) and becomes a broken link if the original file is deleted."
          },
          {
            category: "Docker",
            question: "What is the difference between a Container and an Image?",
            answer: "An Image is a read-only template used to create containers. A Container is a running writeable instance of an image."
          }
        ]);
      });
  }, []);

  const handleCardClick = (idx) => {
    setFlippedCards(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const categories = ["All", ...new Set(cards.map(c => c.category))];

  const filteredCards = cards.filter(c => {
    const matchesCat = activeCategory === "All" || c.category === activeCategory;
    const matchesSearch = c.question.toLowerCase().includes(searchVal.toLowerCase()) || 
                          c.answer.toLowerCase().includes(searchVal.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div>
      <h1 className="gradient-text" style={{ fontSize: "28px", marginBottom: "8px" }}>Interview Preparation</h1>
      <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
        Study core concepts, system administrator scenarios, container networking details, and DevOps architectural case studies using flip cards.
      </p>

      {/* Filter and search bars */}
      <div style={styles.filterRow}>
        <div style={styles.categories}>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                ...styles.catTab,
                background: activeCategory === cat ? "var(--primary-dark)" : "rgba(255,255,255,0.02)",
                color: activeCategory === cat ? "white" : "var(--text-secondary)"
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={styles.search}>
          <Search size={15} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search questions..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      {/* Cards list */}
      <div style={styles.cardsGrid}>
        {filteredCards.length === 0 ? (
          <div style={styles.emptyState}>
            <HelpCircle size={40} color="var(--text-muted)" />
            <span style={{ color: "var(--text-muted)", fontSize: "12px", marginTop: "12px" }}>No flashcards found matching your filters.</span>
          </div>
        ) : (
          filteredCards.map((card, idx) => {
            const isFlipped = !!flippedCards[idx];
            return (
              <div 
                key={idx} 
                onClick={() => handleCardClick(idx)}
                style={styles.cardContainer}
              >
                {/* 3D Flip Card */}
                <div style={{
                  ...styles.cardInner,
                  transform: isFlipped ? "rotateY(180deg)" : "none"
                }}>
                  {/* Front: Question */}
                  <div className="glass-panel" style={styles.cardFront}>
                    <div style={styles.cardHeader}>
                      <span style={styles.categoryBadge}>{card.category}</span>
                      <Flame size={14} color="var(--primary)" />
                    </div>
                    <div style={styles.cardBody}>
                      <h3 style={styles.questionText}>{card.question}</h3>
                    </div>
                    <div style={styles.cardFooter}>
                      <Eye size={12} color="var(--text-muted)" />
                      <span>Click card to reveal answer</span>
                    </div>
                  </div>

                  {/* Back: Answer */}
                  <div className="glass-panel" style={styles.cardBack}>
                    <div style={styles.cardHeader}>
                      <span style={styles.categoryBadge}>{card.category} (Answer)</span>
                      <RefreshCw size={14} color="var(--secondary)" />
                    </div>
                    <div style={styles.cardBody}>
                      <p style={styles.answerText}>{card.answer}</p>
                    </div>
                    <div style={styles.cardFooter}>
                      <span>Click to flip back</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const styles = {
  filterRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    gap: "16px",
    flexWrap: "wrap"
  },
  categories: {
    display: "flex",
    gap: "6px",
    flexWrap: "wrap"
  },
  catTab: {
    border: "1px solid var(--border-color)",
    padding: "6px 14px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "700",
    cursor: "pointer",
    transition: "all 0.2s"
  },
  search: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "var(--bg-input)",
    border: "1px solid var(--border-color)",
    padding: "8px 12px",
    borderRadius: "10px",
    minWidth: "260px"
  },
  searchInput: {
    background: "transparent",
    border: "none",
    outline: "none",
    color: "var(--text-primary)",
    fontSize: "12px",
    flex: 1
  },
  cardsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(290px, 1fr))",
    gap: "24px"
  },
  cardContainer: {
    perspective: "1000px",
    height: "200px",
    cursor: "pointer"
  },
  cardInner: {
    position: "relative",
    width: "100%",
    height: "100%",
    transition: "transform 0.6s",
    transformStyle: "preserve-3d"
  },
  cardFront: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backfaceVisibility: "hidden",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between"
  },
  cardBack: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backfaceVisibility: "hidden",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    transform: "rotateY(180deg)",
    border: "1px solid var(--secondary)",
    background: "rgba(45, 212, 191, 0.02)"
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  categoryBadge: {
    fontSize: "10px",
    fontWeight: "700",
    color: "var(--text-secondary)",
    background: "rgba(255,255,255,0.05)",
    padding: "2px 6px",
    borderRadius: "4px"
  },
  cardBody: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center"
  },
  questionText: {
    fontSize: "14px",
    fontWeight: "700",
    color: "var(--text-primary)",
    lineHeight: "1.4"
  },
  answerText: {
    fontSize: "12px",
    color: "var(--text-secondary)",
    lineHeight: "1.5"
  },
  cardFooter: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "6px",
    fontSize: "10px",
    color: "var(--text-muted)"
  },
  emptyState: {
    gridColumn: "span 12",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    height: "200px"
  }
};
