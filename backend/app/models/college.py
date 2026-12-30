import uuid

from sqlalchemy import (
    Column,
    String,
    Text,
    Boolean,
    DateTime
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class College(Base):
    __tablename__ = "colleges"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    name = Column(String(255), nullable=False)
    short_name = Column(String(100), nullable=True)

    city = Column(String(100), nullable=True)
    district = Column(String(100), nullable=True)
    state = Column(String(100), default="Maharashtra")

    college_type = Column(String(50), nullable=True)

    official_website = Column(Text, nullable=True)
    address = Column(Text, nullable=True)

    affiliation = Column(String(255), nullable=True)
    accreditation = Column(String(100), nullable=True)

    description = Column(Text, nullable=True)

    is_active = Column(Boolean, default=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )