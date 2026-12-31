from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.college import College
from app.models.course import Course
from app.models.college_course import CollegeCourse


router = APIRouter(
    prefix="/api/colleges",
    tags=["Colleges"]
)


def get_college_courses(db: Session, college_id: UUID):
    records = (
        db.query(CollegeCourse, Course)
        .join(Course, CollegeCourse.course_id == Course.id)
        .filter(
            CollegeCourse.college_id == college_id,
            CollegeCourse.verification_status == "verified"
        )
        .all()
    )

    return [
        {
            "college_course_id": str(record.id),
            "course_id": str(course.id),
            "course_name": course.course_name,
            "course_code": course.course_code,
            "course_level": course.course_level,
            "academic_year": record.academic_year,
            "duration_years": record.duration_years,
            "annual_fees": record.annual_fees,
            "total_fees": record.total_fees,
            "eligibility": record.eligibility,
            "intake_capacity": record.intake_capacity,
            "verification_status": record.verification_status
        }
        for record, course in records
    ]


@router.get("/")
def get_colleges(
    search: str | None = None,
    city: str | None = None,
    district: str | None = None,
    college_type: str | None = None,
    course: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    query = db.query(College).filter(
        College.is_active.is_(True)
    )

    if search:
        query = query.filter(
            College.name.ilike(f"%{search}%")
        )

    if city:
        query = query.filter(
            College.city.ilike(f"%{city}%")
        )

    if district:
        query = query.filter(
            College.district.ilike(f"%{district}%")
        )

    if college_type:
        query = query.filter(
            College.college_type.ilike(f"%{college_type}%")
        )

    if course:
        query = (
            query.join(
                CollegeCourse,
                College.id == CollegeCourse.college_id
            )
            .join(
                Course,
                CollegeCourse.course_id == Course.id
            )
            .filter(
                CollegeCourse.verification_status == "verified",
                Course.course_name.ilike(f"%{course}%")
            )
            .distinct()
        )

    total = query.count()

    colleges = (
        query.order_by(College.name)
        .offset(skip)
        .limit(limit)
        .all()
    )

    results = []

    for college in colleges:
        results.append({
            "id": str(college.id),
            "name": college.name,
            "short_name": college.short_name,
            "city": college.city,
            "district": college.district,
            "state": college.state,
            "college_type": college.college_type,
            "official_website": college.official_website,
            "address": college.address,
            "affiliation": college.affiliation,
            "accreditation": college.accreditation,
            "description": college.description,
            "courses": get_college_courses(db, college.id)
        })

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "colleges": results
    }


@router.get("/{college_id}")
def get_college_details(
    college_id: UUID,
    db: Session = Depends(get_db)
):

    college = db.query(College).filter(
        College.id == college_id,
        College.is_active.is_(True)
    ).first()

    if not college:
        raise HTTPException(
            status_code=404,
            detail="College not found"
        )

    return {
        "id": str(college.id),
        "name": college.name,
        "short_name": college.short_name,
        "city": college.city,
        "district": college.district,
        "state": college.state,
        "college_type": college.college_type,
        "official_website": college.official_website,
        "address": college.address,
        "affiliation": college.affiliation,
        "accreditation": college.accreditation,
        "description": college.description,
        "courses": get_college_courses(db, college.id)
    }