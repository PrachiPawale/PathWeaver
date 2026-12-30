import uuid

from sqlalchemy import Column, String, Text, Integer, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.sql import func

from app.db.base import Base


class PathwayStep(Base):
    __tablename__ = "pathway_steps"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    pathway_id = Column(
        UUID(as_uuid=True),
        ForeignKey("pathways.id", ondelete="CASCADE"),
        nullable=False
    )

    step_number = Column(Integer, nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)

    step_type = Column(String(50), nullable=True)

    course_id = Column(
        UUID(as_uuid=True),
        ForeignKey("courses.id", ondelete="SET NULL"),
        nullable=True
    )

    exam_id = Column(
        UUID(as_uuid=True),
        ForeignKey("entrance_exams.id", ondelete="SET NULL"),
        nullable=True
    )

    source_id = Column(
        UUID(as_uuid=True),
        ForeignKey("sources.id", ondelete="SET NULL"),
        nullable=True
    )

    extra_data = Column(
        JSONB,
        default=dict,
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )