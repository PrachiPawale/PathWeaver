import uuid

from sqlalchemy import Column, Text, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class SavedOption(Base):
    __tablename__ = "saved_options"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)

    student_id = Column(
        UUID(as_uuid=True),
        ForeignKey("student_profiles.id"),
        nullable=False
    )

    college_id = Column(
        UUID(as_uuid=True),
        ForeignKey("colleges.id"),
        nullable=True
    )

    course_id = Column(
        UUID(as_uuid=True),
        ForeignKey("courses.id"),
        nullable=True
    )

    pathway_id = Column(
        UUID(as_uuid=True),
        ForeignKey("pathways.id"),
        nullable=True
    )

    notes = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )