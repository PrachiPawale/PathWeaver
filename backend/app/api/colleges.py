from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.college import College


router = APIRouter(
    prefix="/api/colleges",
    tags=["Colleges"]
)


# Get and filter colleges
@router.get("/")
def get_colleges(
    search: str | None = None,
    city: str | None = None,
    district: str | None = None,
    college_type: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):

    query = db.query(College).filter(
        College.is_active.is_(True)
    )

    if search:
        query = query.filter(
            College.name.ilike(f"%{search.strip()}%")
        )

    if city:
        query = query.filter(
            College.city.ilike(f"%{city.strip()}%")
        )

    if district:
        query = query.filter(
            College.district.ilike(f"%{district.strip()}%")
        )

    if college_type:
        query = query.filter(
            College.college_type.ilike(
                f"%{college_type.strip()}%"
            )
        )

    total = query.count()

    colleges = (
        query.order_by(College.name)
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "colleges": [
            {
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
                "description": college.description
            }
            for college in colleges
        ]
    }


# Get individual college details
@router.get("/{college_id}")
def get_college(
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
        "description": college.description
    }