from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import get_db


app = FastAPI(
    title="PathWeaver API",
    description="Education and Career Pathway Guidance Platform",
    version="1.0.0"
)


# CORS configuration

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Root endpoint

@app.get("/")
def root():

    return {
        "project": "PathWeaver",
        "message": "Backend is running"
    }


# Health endpoint

@app.get("/api/health")
def health_check():

    return {
        "status": "healthy"
    }


# Database connection test

@app.get("/api/db-check")
def database_check(db: Session = Depends(get_db)):

    try:

        db.execute(text("SELECT 1"))

        return {
            "status": "success",
            "database": "Connected to Supabase PostgreSQL"
        }

    except Exception as error:

        return {
            "status": "failed",
            "message": "Database connection failed",
            "error": str(error)
        }