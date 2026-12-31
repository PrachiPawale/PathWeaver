from sqlalchemy import Column, String, Text, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class College(Base):
    __tablename__ = "colleges"

    id = Column(UUID(as_uuid=True), primary_key=True)

    name = Column(String, nullable=False)
    short_name = Column(String, nullable=True)

    city = Column(String, nullable=True)
    district = Column(String, nullable=True)
    state = Column(String, nullable=True)

    college_type = Column(String, nullable=True)

    official_website = Column(Text, nullable=True)
    address = Column(Text, nullable=True)

    affiliation = Column(String, nullable=True)
    accreditation = Column(String, nullable=True)

    description = Column(Text, nullable=True)

    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now())