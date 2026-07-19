# DevOpsVerse 🚀

**DevOpsVerse** is an interactive, gamified, and AI-powered learning platform designed to teach DevOps concepts from absolute beginner to advanced. It provides a visual roadmap, hands-on simulators (Linux Terminal, Git Graph, Kubernetes Cluster, CI/CD Pipelines, and Terraform Plan), installation guides, interactive quizzes, interview preparation flashcards, and an AI DevOps Mentor.

---

## 🌟 Key Features

1. **Linux Academy & Terminal**: Learn system concepts and run commands in a stateful virtual terminal simulation (supporting commands like `ls`, `cd`, `mkdir`, `rm`, `chmod`, `systemctl`, and challenges).
2. **Interactive Git Playground**: Type Git commands (`git init`, `git branch`, `git commit`, `git merge`) and see a live Git commit graph update dynamically.
3. **Kubernetes Cluster Visualizer**: Interact with a mock Kubernetes cluster. Scale replica sets, delete pods to watch automatic self-healing recovery, and inspect service ingress routes.
4. **CI/CD Pipeline Animator**: Trigger builds, witness dynamic log streaming, and track build-test-deploy status checks.
5. **Terraform Infrastructure-as-Code Planner**: Work with terraform configuration syntax, click Plan/Apply, and see AWS resources provision visually.
6. **Simulated Monitoring & Metrics**: A Grafana-like UI tracking CPU, memory, and container status charts under synthetic load testing.
7. **AI DevOps Mentor**: Interactive chatbot ready to explain concepts, generate configuration files (YAML, Dockerfiles), and debug build logs.
8. **Daily Challenges & Interview Prep**: Interactive question banks and gamified daily challenges with XP scoring and badges.

---

## 📁 Repository Structure

```text
DevOpsVerse/
├── frontend/             # React + Vite frontend SPA
│   ├── src/
│   │   ├── components/   # Interactive visual modules
│   │   ├── utils/        # Simulator state engines
│   │   ├── App.jsx       # Main layout, router and user stats
│   │   └── index.css     # Premium dark neon CSS styles
├── backend/              # FastAPI application
│   ├── main.py           # Application entrypoint
│   ├── database.py       # User progress SQLite persistence
│   └── routers/          # AI Mentor, challenges and documentation APIs
└── README.md
```

---

## 🚀 Running DevOpsVerse Locally

### Prerequisites
- Node.js (v18+)
- Python (v3.9+)

### Installation

1. Install root and frontend dependencies:
   ```bash
   npm install
   npm run install:all
   ```

2. Run both the frontend and backend servers concurrently:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to:
   - Frontend: `http://localhost:5173`
   - Backend APIs: `http://localhost:8000/docs`
