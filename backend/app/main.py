from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.api.pathways import router as pathways_router

from app.api.colleges import router as colleges_router
from app.api.college_courses import router as college_courses_router

from app.api.compare_colleges import router as compare_colleges_router
from app.api.exams import router as exams_router

from app.api.profiles import router as profiles_router
from app.api.saved_options import router as saved_options_router

app = FastAPI(
    title="PathWeaver API",
    description="Education and Career Pathway Guidance Platform",
    version="1.0.0",
    
)
app.include_router(pathways_router)
app.include_router(colleges_router)
app.include_router(college_courses_router)
app.include_router(compare_colleges_router)
app.include_router(exams_router)
app.include_router(profiles_router)
app.include_router(saved_options_router)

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