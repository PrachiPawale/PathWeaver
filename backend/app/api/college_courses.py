from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db

from app.models.college import College
from app.models.course import Course
from app.models.college_course import CollegeCourse


router = APIRouter(
    prefix="/api",
    tags=["College Courses"]
)


# Get all available courses
@router.get("/courses")
def get_courses(
    db: Session = Depends(get_db)
):

    courses = (
        db.query(Course)
        .order_by(Course.course_name)
        .all()
    )

    return [
        {
            "id": str(course.id),
            "course_name": course.course_name,
            "course_code": course.course_code,
            "course_level": course.course_level,
            "stream": course.stream,
            "duration_years": course.duration_years,
            "description": course.description
        }
        for course in courses
    ]


# Get verified courses offered by a college
@router.get("/colleges/{college_id}/courses")
def get_college_courses(
    college_id: UUID,
    db: Session = Depends(get_db)
):

    college = (
        db.query(College)
        .filter(
            College.id == college_id,
            College.is_active.is_(True)
        )
        .first()
    )

    if not college:
        raise HTTPException(
            status_code=404,
            detail="College not found"
        )

    results = (
        db.query(CollegeCourse, Course)
        .join(
            Course,
            CollegeCourse.course_id == Course.id
        )
        .filter(
            CollegeCourse.college_id == college_id,
            CollegeCourse.verification_status == "verified"
        )
        .order_by(Course.course_name)
        .all()
    )

    return {
        "college": {
            "id": str(college.id),
            "name": college.name,
            "city": college.city
        },

        "courses": [
            {
                "college_course_id": str(record.id),
                "course_id": str(course.id),
                "course_name": course.course_name,
                "course_code": course.course_code,
                "course_level": course.course_level,
                "academic_year": record.academic_year,
                "duration_years": (
                    float(record.duration_years)
                    if record.duration_years is not None
                    else None
                ),
                "annual_fees": (
                    float(record.annual_fees)
                    if record.annual_fees is not None
                    else None
                ),
                "total_fees": (
                    float(record.total_fees)
                    if record.total_fees is not None
                    else None
                ),
                "eligibility": record.eligibility,
                "intake_capacity": record.intake_capacity,
                "verification_status": record.verification_status
            }
            for record, course in results
        ]
    }