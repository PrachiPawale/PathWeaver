import uuid

from sqlalchemy import Column, String, Text, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.db.base import Base


class Pathway(Base):
    __tablename__ = "pathways"

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    title = Column(String(200), nullable=False)
    slug = Column(String(200), unique=True)

    description = Column(Text, nullable=True)
    pathway_type = Column(String(100), nullable=True)
    duration_description = Column(String(100), nullable=True)

    eligibility = Column(Text, nullable=True)
    career_opportunities = Column(Text, nullable=True)

    status = Column(String(30), default="draft")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )