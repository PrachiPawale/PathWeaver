import uuid

from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.student_profile import StudentProfile

from app.schemas.student_profile import (
    StudentProfileCreate,
    StudentProfileUpdate,
    StudentProfileResponse
)

from app.core.security import get_current_user


router = APIRouter(
    prefix="/api/profiles",
    tags=["Student Profiles"]
)


@router.get("/me", response_model=StudentProfileResponse)
def get_my_profile(
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == uuid.UUID(user["id"])
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Student profile not found"
        )

    return profile


@router.post("/me", response_model=StudentProfileResponse)
def create_my_profile(
    profile_data: StudentProfileCreate,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    user_id = uuid.UUID(user["id"])

    existing_profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == user_id
    ).first()

    if existing_profile:
        raise HTTPException(
            status_code=409,
            detail="Profile already exists. Use PUT to update it."
        )

    profile = StudentProfile(
        id=uuid.uuid4(),
        user_id=user_id,
        **profile_data.model_dump()
    )

    db.add(profile)
    db.commit()
    db.refresh(profile)

    return profile


@router.put("/me", response_model=StudentProfileResponse)
def update_my_profile(
    profile_data: StudentProfileUpdate,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    user_id = uuid.UUID(user["id"])

    profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == user_id
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Student profile not found"
        )

    update_data = profile_data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)

    return profile