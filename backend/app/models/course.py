from sqlalchemy import Column, String, Text, Numeric, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class Course(Base):
    __tablename__ = "courses"

    id = Column(UUID(as_uuid=True), primary_key=True)

    course_name = Column(String(200), nullable=False)
    course_code = Column(String(50), nullable=True)

    course_level = Column(String(50), nullable=True)
    stream = Column(String(100), nullable=True)

    duration_years = Column(Numeric(3, 1), nullable=True)

    description = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )