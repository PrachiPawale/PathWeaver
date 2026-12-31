from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, model_validator
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.security import get_current_user

from app.models.student_profile import StudentProfile
from app.models.saved_option import SavedOption
from app.models.college import College
from app.models.course import Course
from app.models.pathway import Pathway


router = APIRouter(
    prefix="/api/saved-options",
    tags=["Saved Options"]
)


class SavedOptionCreate(BaseModel):
    college_id: UUID | None = None
    course_id: UUID | None = None
    pathway_id: UUID | None = None
    notes: str | None = None

    @model_validator(mode="after")
    def validate_target(self):
        targets = [
            self.college_id,
            self.course_id,
            self.pathway_id
        ]

        if sum(value is not None for value in targets) != 1:
            raise ValueError(
                "Provide exactly one of college_id, course_id or pathway_id."
            )

        return self


def get_student_profile(db: Session, user: dict):
    profile = db.query(StudentProfile).filter(
        StudentProfile.user_id == UUID(user["id"])
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Student profile not found. Please complete your profile first."
        )

    return profile


def format_saved_option(db: Session, option: SavedOption):

    result = {
        "id": str(option.id),
        "student_id": str(option.student_id),
        "college_id": str(option.college_id) if option.college_id else None,
        "course_id": str(option.course_id) if option.course_id else None,
        "pathway_id": str(option.pathway_id) if option.pathway_id else None,
        "notes": option.notes,
        "created_at": option.created_at,
        "type": None,
        "title": None,
        "subtitle": None
    }

    if option.college_id:
        college = db.query(College).filter(
            College.id == option.college_id
        ).first()

        result["type"] = "college"

        if college:
            result["title"] = college.name
            result["subtitle"] = college.city

    elif option.course_id:
        course = db.query(Course).filter(
            Course.id == option.course_id
        ).first()

        result["type"] = "course"

        if course:
            result["title"] = course.course_name
            result["subtitle"] = course.course_level

    elif option.pathway_id:
        pathway = db.query(Pathway).filter(
            Pathway.id == option.pathway_id
        ).first()

        result["type"] = "pathway"

        if pathway:
            result["title"] = pathway.title
            result["subtitle"] = pathway.description

    return result


# GET: Fetch logged-in student's saved options

@router.get("/")
def get_saved_options(
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    profile = get_student_profile(db, user)

    options = (
        db.query(SavedOption)
        .filter(SavedOption.student_id == profile.id)
        .order_by(SavedOption.created_at.desc())
        .all()
    )

    return {
        "total": len(options),
        "saved_options": [
            format_saved_option(db, option)
            for option in options
        ]
    }


# POST: Save a college, course or pathway

@router.post("/")
def create_saved_option(
    payload: SavedOptionCreate,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    profile = get_student_profile(db, user)

    # Check whether the requested record exists
    if payload.college_id:
        exists = db.query(College).filter(
            College.id == payload.college_id,
            College.is_active.is_(True)
        ).first()

        if not exists:
            raise HTTPException(404, "College not found.")

    elif payload.course_id:
        exists = db.query(Course).filter(
            Course.id == payload.course_id
        ).first()

        if not exists:
            raise HTTPException(404, "Course not found.")

    elif payload.pathway_id:
        exists = db.query(Pathway).filter(
            Pathway.id == payload.pathway_id,
            Pathway.status == "published"
        ).first()

        if not exists:
            raise HTTPException(404, "Published pathway not found.")

    # Prevent duplicate saves
    duplicate_query = db.query(SavedOption).filter(
        SavedOption.student_id == profile.id
    )

    if payload.college_id:
        duplicate_query = duplicate_query.filter(
            SavedOption.college_id == payload.college_id
        )

    elif payload.course_id:
        duplicate_query = duplicate_query.filter(
            SavedOption.course_id == payload.course_id
        )

    elif payload.pathway_id:
        duplicate_query = duplicate_query.filter(
            SavedOption.pathway_id == payload.pathway_id
        )

    duplicate = duplicate_query.first()

    if duplicate:
        raise HTTPException(
            status_code=409,
            detail="This option is already saved."
        )

    option = SavedOption(
        student_id=profile.id,
        college_id=payload.college_id,
        course_id=payload.course_id,
        pathway_id=payload.pathway_id,
        notes=payload.notes
    )

    db.add(option)
    db.commit()
    db.refresh(option)

    return {
        "message": "Option saved successfully.",
        "saved_option": format_saved_option(db, option)
    }


# DELETE: Remove a saved option

@router.delete("/{option_id}")
def delete_saved_option(
    option_id: UUID,
    db: Session = Depends(get_db),
    user: dict = Depends(get_current_user)
):
    profile = get_student_profile(db, user)

    option = db.query(SavedOption).filter(
        SavedOption.id == option_id,
        SavedOption.student_id == profile.id
    ).first()

    if not option:
        raise HTTPException(
            status_code=404,
            detail="Saved option not found."
        )

    db.delete(option)
    db.commit()

    return {
        "message": "Saved option removed successfully."
    }