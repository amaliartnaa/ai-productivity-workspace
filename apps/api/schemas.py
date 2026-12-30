from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

class GoalCreate(BaseModel):
    model_config = ConfigDict(
        str_strip_whitespace=True,
        extra="forbid",
    )

    title: str = Field(
        min_length=1,
        max_length=150,
    )

    description: str | None = Field(
        default=None,
        max_length=5000,
    )

    category: str = Field(
        min_length=1,
        max_length=50,
    )

    target_date: date | None = None

class GoalRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    title: str
    description: str | None
    category: str
    status: str
    target_date: date | None
    created_at: datetime
    updated_at: datetime