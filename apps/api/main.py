import os

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from auth import get_current_subject
from goals import router as goals_router

app = FastAPI(
    title="AI Productivity Workspace API",
    version="0.1.0",
)

cors_allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ALLOWED_ORIGINS", "http://localhost:3000"
    ).split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_allowed_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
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