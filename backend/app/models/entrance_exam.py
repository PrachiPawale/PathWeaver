from sqlalchemy import Column, String, Text, Date, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class EntranceExam(Base):
    __tablename__ = "entrance_exams"

    id = Column(UUID(as_uuid=True), primary_key=True)

    exam_name = Column(String(255), nullable=False)
    exam_code = Column(String(100), nullable=True)

    conducting_authority = Column(String(255), nullable=True)
    official_website = Column(Text, nullable=True)

    exam_level = Column(String(50), nullable=True)
    description = Column(Text, nullable=True)

    application_start_date = Column(Date, nullable=True)
    application_end_date = Column(Date, nullable=True)
    exam_date = Column(Date, nullable=True)

    academic_year = Column(String(50), nullable=True)
    status = Column(String(50), nullable=True)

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