import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import httpx

router = APIRouter(prefix="/api/ai", tags=["AI Mentor"])

class ChatRequest(BaseModel):
    message: str
    context: str = ""

# Local responses for common DevOps questions in case no API key is set
DEV_RESPONSES = {
    "what is docker": (
        "### What is Docker? 🐳\n\n"
        "**Docker** is an open-source platform that automates the deployment of applications inside lightweight, portable containers. "
        "Unlike virtual machines that package an entire operating system, Docker containers share the host OS kernel, "
        "making them incredibly fast to boot and light on resource consumption.\n\n"
        "**Key Concepts:**\n"
        "- **Dockerfile**: A script containing instructions to build an image.\n"
        "- **Image**: A read-only template used to create containers.\n"
        "- **Container**: A running instance of an image."
    ),
    "difference between pod and container": (
        "### Pod vs. Container in Kubernetes ☸️\n\n"
        "1. **Container**: A single runtime instance of an application image (e.g., Docker container) running in isolation.\n"
        "2. **Pod**: The smallest deployable object in Kubernetes. A Pod acts as a wrapper that can host **one or more containers** (often a main app container and a helper/sidecar container).\n\n"
        "**Core Differences:**\n"
        "- **Shared Network**: All containers in a Pod share the same network namespace (localhost) and IP address.\n"
        "- **Shared Storage**: Containers in a Pod can mount shared volumes.\n"
        "- **Scaling**: You scale Pods, not individual containers."
    ),
    "explain kubernetes": (
        "### Kubernetes (K8s) Overview ☸️\n\n"
        "**Kubernetes** is an open-source container orchestration system for automating application deployment, scaling, and management.\n\n"
        "**Core Components:**\n"
        "- **Control Plane**: Manages the cluster (API Server, Scheduler, Controller Manager, etcd).\n"
        "- **Worker Nodes**: Run the actual applications inside Pods. Managed by the **Kubelet** service.\n"
        "- **Service**: Exposes Pods to external traffic and handles load balancing."
    ),
    "why use jenkins": (
        "### Why use Jenkins? 🏗️\n\n"
        "**Jenkins** is the leading open-source automation server. It provides hundreds of plugins to support building, deploying, "
        "and automating any project.\n\n"
        "**Benefits:**\n"
        "- **Extensibility**: Massive plugin ecosystem integrating with Git, Docker, Kubernetes, AWS, etc.\n"
        "- **Pipeline as Code**: Write your build process in a `Jenkinsfile` (using Groovy syntax).\n"
        "- **Self-Hosted**: Full control over build runners and security."
    ),
    "create dockerfile": (
        "### Sample Multi-Stage Dockerfile for React/Node App 🐳\n\n"
        "```dockerfile\n"
        "# Build Stage\n"
        "FROM node:18-alpine AS build\n"
        "WORKDIR /app\n"
        "COPY package*.json ./\n"
        "RUN npm install\n"
        "COPY . .\n"
        "RUN npm run build\n\n"
        "# Production Stage\n"
        "FROM nginx:stable-alpine\n"
        "COPY --from=build /app/dist /usr/share/nginx/html\n"
        "EXPOSE 80\n"
        "CMD [\"nginx\", \"-g\", \"daemon off;\"]\n"
        "```"
    ),
    "explain ci/cd": (
        "### CI/CD Explained 🚀\n\n"
        "**CI/CD** stands for Continuous Integration and Continuous Delivery (or Deployment).\n\n"
        "- **Continuous Integration (CI)**: Developers commit code frequently. Automated tests and builds run immediately to verify correctness. "
        "Goal: Find bugs early.\n"
        "- **Continuous Delivery (CD)**: Automated deployment to staging/testing. Production deployment is manual (one-click).\n"
        "- **Continuous Deployment (CD)**: Fully automated deployment pipelines that push verified code changes all the way to production."
    ),
    "generate yaml": (
        "### Kubernetes Deployment & Service YAML ☸️\n\n"
        "```yaml\n"
        "apiVersion: apps/v1\n"
        "kind: Deployment\n"
        "metadata:\n"
        "  name: web-app\n"
        "  labels:\n"
        "    app: web\n"
        "spec:\n"
        "  replicas: 3\n"
        "  selector:\n"
        "    matchLabels:\n"
        "      app: web\n"
        "  template:\n"
        "    metadata:\n"
        "      labels:\n"
        "        app: web\n"
        "    spec:\n"
        "      containers:\n"
        "      - name: nginx\n"
        "        image: nginx:alpine\n"
        "        ports:\n"
        "        - containerPort: 80\n"
        "---\n"
        "apiVersion: v1\n"
        "kind: Service\n"
        "metadata:\n"
        "  name: web-service\n"
        "spec:\n"
        "  selector:\n"
        "    app: web\n"
        "  ports:\n"
        "    - protocol: TCP\n"
        "      port: 80\n"
        "      targetPort: 80\n"
        "  type: ClusterIP\n"
        "```"
    ),
    "debug jenkins": (
        "### Jenkins Pipeline Debugging Guide 🛠️\n\n"
        "If your pipeline fails:\n"
        "1. **Check Console Output**: Click on the build number > Console Output to see the logs.\n"
        "2. **Check Agent Status**: Make sure the target build agent is online and has appropriate tool permissions (e.g. `docker` permission).\n"
        "3. **Validate Workspace Space**: Large workspaces can run out of disk space on build executors. Add a clean workspace step: `cleanWs()` in your post actions.\n"
        "4. **Syntax Validation**: Ensure brackets are closed and environment variables are accessed properly (e.g. `${env.BUILD_NUMBER}`)."
    )
}

@router.post("/ask")
async def ask_mentor(req: ChatRequest):
    query = req.message.lower().strip()
    
    # Check if a custom OpenAI/Ollama endpoint is configured
    openai_key = os.getenv("OPENAI_API_KEY")
    ollama_url = os.getenv("OLLAMA_API_URL", "http://localhost:11434")
    
    if openai_key:
        try:
            async with httpx.AsyncClient() as client:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {openai_key}"},
                    json={
                        "model": "gpt-4o-mini",
                        "messages": [
                            {"role": "system", "content": "You are a professional DevOps Mentor helping beginners learn Linux, Docker, K8s, Terraform, Git, CI/CD, AWS, and monitoring. Keep answers clear, technical, structured, and use Markdown."},
                            {"role": "user", "content": req.message}
                        ]
                    },
                    timeout=15.0
                )
                if resp.status_code == 200:
                    data = resp.json()
                    return {"reply": data["choices"][0]["message"]["content"]}
        except Exception:
            pass # Fall back to local database on error
            
    # Search local fallback database
    for keyword, response in DEV_RESPONSES.items():
        if keyword in query:
            return {"reply": response}
            
    # Default smart advice
    return {
        "reply": (
            f"Hello! I am your AI DevOps Mentor. I noticed you asked: *\"{req.message}\"*.\n\n"
            "Here is some general advice:\n"
            "- If you are studying **Linux**, try completing tasks in the **Linux Academy** tab.\n"
            "- If you want to check **Git**, run commands in the **Git Playground**.\n"
            "- For orchestration, check out the **Kubernetes Simulator** where you can see self-healing in action!\n\n"
            "Try asking questions containing terms like **Docker**, **Kubernetes**, **Pod vs Container**, **CI/CD**, **Terraform**, or **Jenkins** for a detailed explanation!"
        )
    }
