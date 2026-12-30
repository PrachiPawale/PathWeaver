from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.pathway import Pathway
from app.models.pathway_step import PathwayStep


router = APIRouter(
    prefix="/api/pathways",
    tags=["Pathways"]
)


# Get all published pathways
@router.get("/")
def get_pathways(db: Session = Depends(get_db)):

    pathways = (
        db.query(Pathway)
        .filter(Pathway.status == "published")
        .order_by(Pathway.title)
        .all()
    )

    return pathways


# Get one published pathway
@router.get("/{slug}")
def get_pathway(slug: str, db: Session = Depends(get_db)):

    pathway = (
        db.query(Pathway)
        .filter(
            Pathway.slug == slug,
            Pathway.status == "published"
        )
        .first()
    )

    if not pathway:
        raise HTTPException(
            status_code=404,
            detail="Pathway not found"
        )

    return pathway


# Get pathway with all its steps
@router.get("/{slug}/map")
def get_pathway_map(slug: str, db: Session = Depends(get_db)):

    pathway = (
        db.query(Pathway)
        .filter(
            Pathway.slug == slug,
            Pathway.status == "published"
        )
        .first()
    )

    if not pathway:
        raise HTTPException(
            status_code=404,
            detail="Pathway not found"
        )

    steps = (
        db.query(PathwayStep)
        .filter(PathwayStep.pathway_id == pathway.id)
        .order_by(PathwayStep.step_number)
        .all()
    )

    return {
        "pathway": {
            "id": str(pathway.id),
            "title": pathway.title,
            "slug": pathway.slug,
            "description": pathway.description,
            "pathway_type": pathway.pathway_type,
            "duration_description": pathway.duration_description,
            "eligibility": pathway.eligibility,
            "career_opportunities": pathway.career_opportunities
        },
        "steps": [
            {
                "id": str(step.id),
                "step_number": step.step_number,
                "title": step.title,
                "description": step.description,
                "step_type": step.step_type,
                "course_id": str(step.course_id) if step.course_id else None,
                "exam_id": str(step.exam_id) if step.exam_id else None,
                "source_id": str(step.source_id) if step.source_id else None,
                "extra_data": step.extra_data
            }
            for step in steps
        ]
    }