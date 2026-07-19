from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database import init_db
from backend.routers import ai, challenges, docs

# Initialize the SQLite database and seed default values if empty
init_db()

app = FastAPI(
    title="DevOpsVerse API",
    description="Backend API for the DevOpsVerse Interactive Learning Platform",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify the client origin e.g. ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(ai.router)
app.include_router(challenges.router)
app.include_router(docs.router)

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Welcome to DevOpsVerse Backend Services!",
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
