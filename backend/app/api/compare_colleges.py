from uuid import UUID
from decimal import Decimal

from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db

from app.models.college import College
from app.models.course import Course
from app.models.college_course import CollegeCourse


router = APIRouter(
    prefix="/api/colleges",
    tags=["College Comparison"]
)


def convert_decimal(value):
    if value is None:
        return None
    return float(value)


@router.get("/compare")
def compare_colleges(
    college_ids: list[UUID] = Query(...),
    course_id: UUID | None = None,
    db: Session = Depends(get_db)
):

    # Remove duplicate college IDs
    college_ids = list(dict.fromkeys(college_ids))

    if len(college_ids) < 2:
        raise HTTPException(
            status_code=400,
            detail="Select at least two colleges to compare."
        )

    if len(college_ids) > 4:
        raise HTTPException(
            status_code=400,
            detail="You can compare a maximum of four colleges."
        )

    # Fetch selected colleges
    colleges = (
        db.query(College)
        .filter(
            College.id.in_(college_ids),
            College.is_active.is_(True)
        )
        .all()
    )

    if len(colleges) != len(college_ids):
        raise HTTPException(
            status_code=404,
            detail="One or more colleges were not found."
        )

    comparison = []

    for college in colleges:

        query = (
            db.query(CollegeCourse, Course)
            .join(
                Course,
                CollegeCourse.course_id == Course.id
            )
            .filter(
                CollegeCourse.college_id == college.id,
                CollegeCourse.verification_status == "verified"
            )
        )

        if course_id:
            query = query.filter(
                CollegeCourse.course_id == course_id
            )

        course_records = query.order_by(
            Course.course_name
        ).all()

        courses = []

        for record, course in course_records:

            courses.append({
                "course_id": str(course.id),
                "course_name": course.course_name,
                "academic_year": record.academic_year,
                "duration_years": convert_decimal(
                    record.duration_years
                ),
                "annual_fees": convert_decimal(
                    record.annual_fees
                ),
                "total_fees": convert_decimal(
                    record.total_fees
                ),
                "eligibility": record.eligibility,
                "intake_capacity": record.intake_capacity
            })

        comparison.append({
            "college_id": str(college.id),
            "college_name": college.name,
            "city": college.city,
            "district": college.district,
            "college_type": college.college_type,
            "affiliation": college.affiliation,
            "accreditation": college.accreditation,
            "official_website": college.official_website,
            "courses": courses
        })

    return {
        "total_colleges": len(comparison),
        "comparison": comparison
    }