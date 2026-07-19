import json
import os
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from backend.database import get_db, UserProgress

router = APIRouter(prefix="/api/challenges", tags=["Challenges & Progress"])

class XpGainRequest(BaseModel):
    amount: int
    challenge_id: str = ""
    badge_unlocked: str = ""

# Load quiz questions
QUIZ_FILE_PATH = os.path.join(os.path.dirname(__file__), "..", "data", "quiz_questions.json")

@router.get("/quiz")
def get_quiz():
    try:
        with open(QUIZ_FILE_PATH, "r") as f:
            return json.load(f)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load quizzes: {str(e)}")

@router.get("/progress")
def get_progress(db: Session = Depends(get_db)):
    progress = db.query(UserProgress).filter(UserProgress.id == 1).first()
    if not progress:
        progress = UserProgress(id=1, xp=0, level=1, completed_challenges="", badges="", streak=0)
        db.add(progress)
        db.commit()
        db.refresh(progress)
    
    # Parse comma-separated fields
    completed = [x for x in progress.completed_challenges.split(",") if x]
    badges = [x for x in progress.badges.split(",") if x]
    
    return {
        "xp": progress.xp,
        "level": progress.level,
        "completed_challenges": completed,
        "badges": badges,
        "streak": progress.streak
    }

@router.post("/add-xp")
def add_xp(req: XpGainRequest, db: Session = Depends(get_db)):
    progress = db.query(UserProgress).filter(UserProgress.id == 1).first()
    if not progress:
        progress = UserProgress(id=1, xp=0, level=1, completed_challenges="", badges="", streak=0)
        db.add(progress)
        db.commit()
        db.refresh(progress)
        
    progress.xp += req.amount
    
    # Calculate simple leveling: each level requires 200 XP
    new_level = 1 + (progress.xp // 200)
    if new_level > progress.level:
        progress.level = new_level
        progress.streak += 1 # Increment streak on level up
        
    if req.challenge_id:
        completed_list = [x for x in progress.completed_challenges.split(",") if x]
        if req.challenge_id not in completed_list:
            completed_list.append(req.challenge_id)
            progress.completed_challenges = ",".join(completed_list)
            
    if req.badge_unlocked:
        badges_list = [x for x in progress.badges.split(",") if x]
        if req.badge_unlocked not in badges_list:
            badges_list.append(req.badge_unlocked)
            progress.badges = ",".join(badges_list)
            
    db.commit()
    db.refresh(progress)
    
    return {
        "xp": progress.xp,
        "level": progress.level,
        "completed_challenges": [x for x in progress.completed_challenges.split(",") if x],
        "badges": [x for x in progress.badges.split(",") if x],
        "streak": progress.streak
    }

@router.post("/reset")
def reset_progress(db: Session = Depends(get_db)):
    progress = db.query(UserProgress).filter(UserProgress.id == 1).first()
    if progress:
        progress.xp = 0
        progress.level = 1
        progress.completed_challenges = ""
        progress.badges = ""
        progress.streak = 0
        db.commit()
        db.refresh(progress)
    return {
        "xp": 0,
        "level": 1,
        "completed_challenges": [],
        "badges": [],
        "streak": 0
    }
