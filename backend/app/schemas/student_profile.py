from uuid import UUID
from decimal import Decimal
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class StudentProfileCreate(BaseModel):
    full_name: str | None = None
    email: EmailStr | None = None

    education_level: str | None = None
    current_course: str | None = None
    graduation_year: int | None = None

    preferred_pathway: str | None = None
    preferred_location: str | None = None

    budget_min: Decimal | None = None
    budget_max: Decimal | None = None

    category: str | None = None


class StudentProfileUpdate(BaseModel):
    full_name: str | None = None
    email: EmailStr | None = None

    education_level: str | None = None
    current_course: str | None = None
    graduation_year: int | None = None

    preferred_pathway: str | None = None
    preferred_location: str | None = None

    budget_min: Decimal | None = None
    budget_max: Decimal | None = None

    category: str | None = None


class StudentProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID

    full_name: str | None = None
    email: str | None = None

    education_level: str | None = None
    current_course: str | None = None
    graduation_year: int | None = None

    preferred_pathway: str | None = None
    preferred_location: str | None = None

    budget_min: Decimal | None = None
    budget_max: Decimal | None = None

    category: str | None = None

    created_at: datetime | None = None
    updated_at: datetime | None = None