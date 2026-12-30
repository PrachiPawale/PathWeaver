from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.entrance_exam import EntranceExam


router = APIRouter(
    prefix="/api/exams",
    tags=["Entrance Exams"]
)


# Get all entrance exams
@router.get("/")
def get_exams(
    search: str | None = None,
    status: str | None = None,
    academic_year: str | None = None,
    db: Session = Depends(get_db)
):

    query = db.query(EntranceExam)

    if search:
        search_term = f"%{search.strip()}%"

        query = query.filter(
            EntranceExam.exam_name.ilike(search_term)
            | EntranceExam.exam_code.ilike(search_term)
        )

    if status:
        query = query.filter(
            EntranceExam.status == status
        )

    if academic_year:
        query = query.filter(
            EntranceExam.academic_year == academic_year
        )

    exams = query.order_by(EntranceExam.exam_name).all()

    return [
        {
            "id": str(exam.id),
            "exam_name": exam.exam_name,
            "exam_code": exam.exam_code,
            "conducting_authority": exam.conducting_authority,
            "official_website": exam.official_website,
            "exam_level": exam.exam_level,
            "description": exam.description,
            "application_start_date": exam.application_start_date,
            "application_end_date": exam.application_end_date,
            "exam_date": exam.exam_date,
            "academic_year": exam.academic_year,
            "status": exam.status,
            "source_id": str(exam.source_id) if exam.source_id else None
        }
        for exam in exams
    ]


# Search entrance exams
@router.get("/search")
def search_exams(
    q: str,
    db: Session = Depends(get_db)
):

    search_term = f"%{q.strip()}%"

    exams = (
        db.query(EntranceExam)
        .filter(
            EntranceExam.exam_name.ilike(search_term)
            | EntranceExam.exam_code.ilike(search_term)
        )
        .all()
    )

    return [
        {
            "id": str(exam.id),
            "exam_name": exam.exam_name,
            "exam_code": exam.exam_code,
            "conducting_authority": exam.conducting_authority,
            "official_website": exam.official_website,
            "status": exam.status,
            "academic_year": exam.academic_year
        }
        for exam in exams
    ]


# Get individual exam details
@router.get("/{exam_id}")
def get_exam(
    exam_id: UUID,
    db: Session = Depends(get_db)
):

    exam = (
        db.query(EntranceExam)
        .filter(EntranceExam.id == exam_id)
        .first()
    )

    if not exam:
        raise HTTPException(
            status_code=404,
            detail="Entrance exam not found"
        )

    return {
        "id": str(exam.id),
        "exam_name": exam.exam_name,
        "exam_code": exam.exam_code,
        "conducting_authority": exam.conducting_authority,
        "official_website": exam.official_website,
        "exam_level": exam.exam_level,
        "description": exam.description,
        "application_start_date": exam.application_start_date,
        "application_end_date": exam.application_end_date,
        "exam_date": exam.exam_date,
        "academic_year": exam.academic_year,
        "status": exam.status,
        "source_id": str(exam.source_id) if exam.source_id else None
    }