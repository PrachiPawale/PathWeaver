from sqlalchemy import (
    Column,
    String,
    Text,
    Numeric,
    Integer,
    DateTime,
    ForeignKey
)

from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class CollegeCourse(Base):
    __tablename__ = "college_courses"

    id = Column(UUID(as_uuid=True), primary_key=True)

    college_id = Column(
        UUID(as_uuid=True),
        ForeignKey("colleges.id"),
        nullable=False
    )

    course_id = Column(
        UUID(as_uuid=True),
        ForeignKey("courses.id"),
        nullable=False
    )

    academic_year = Column(String, nullable=False)

    duration_years = Column(Numeric, nullable=True)

    annual_fees = Column(Numeric, nullable=True)
    total_fees = Column(Numeric, nullable=True)

    eligibility = Column(Text, nullable=True)

    intake_capacity = Column(Integer, nullable=True)

    verification_status = Column(String, nullable=True)

    source_id = Column(
        UUID(as_uuid=True),
        ForeignKey("sources.id"),
        nullable=True
    )

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now())