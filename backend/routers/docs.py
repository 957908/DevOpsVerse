import json
import os
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api/docs", tags=["Documentation"])

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")

@router.get("/installation")
def get_installation_guides():
    file_path = os.path.join(DATA_DIR, "installation_guides.json")
    try:
        with open(file_path, "r") as f:
            return json.load(f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load installation guides: {str(e)}")

@router.get("/interview")
def get_interview_questions():
    file_path = os.path.join(DATA_DIR, "interview_questions.json")
    try:
        with open(file_path, "r") as f:
            return json.load(f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load interview questions: {str(e)}")
