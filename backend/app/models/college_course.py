from sqlalchemy import (
    Column,
    String,
    Text,
    Integer,
    Numeric,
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
        ForeignKey("colleges.id", ondelete="CASCADE"),
        nullable=False
    )

    course_id = Column(
        UUID(as_uuid=True),
        ForeignKey("courses.id", ondelete="CASCADE"),
        nullable=False
    )

    academic_year = Column(String(20), nullable=False)

    duration_years = Column(Numeric(3, 1), nullable=True)

    annual_fees = Column(Numeric(12, 2), nullable=True)
    total_fees = Column(Numeric(12, 2), nullable=True)

    eligibility = Column(Text, nullable=True)

    intake_capacity = Column(Integer, nullable=True)

    verification_status = Column(
        String(30),
        default="pending"
    )

    source_id = Column(
        UUID(as_uuid=True),
        ForeignKey("sources.id", ondelete="SET NULL"),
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