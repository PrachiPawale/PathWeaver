from sqlalchemy import Column, String, Integer, Numeric, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True)

    user_id = Column(UUID(as_uuid=True), nullable=False, index=True)

    full_name = Column(String, nullable=True)
    email = Column(String, nullable=True)

    education_level = Column(String, nullable=True)
    current_course = Column(String, nullable=True)
    graduation_year = Column(Integer, nullable=True)

    preferred_pathway = Column(String, nullable=True)
    preferred_location = Column(String, nullable=True)

    budget_min = Column(Numeric, nullable=True)
    budget_max = Column(Numeric, nullable=True)

    category = Column(String, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )