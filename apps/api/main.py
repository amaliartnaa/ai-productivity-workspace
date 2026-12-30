from fastapi import FastAPI, Depends
from auth import get_current_subject
from goals import router as goals_router

app = FastAPI(
    title="AI Productivity Workspace API",
    version="0.1.0",
)

app.include_router(goals_router)

@app.get("/health")
def health_check():
    return{
        "status": "ok",
        "service": "productivity-api",
    }

@app.get("/api/v1/me")
def get_me(subject: str = Depends(get_current_subject)):
    return {
        "auth_subject": subject
    }