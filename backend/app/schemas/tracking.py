import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator


class SleepLogCreate(BaseModel):
    sleep_start: datetime
    sleep_end: datetime
    quality_rating: int | None = Field(default=None, ge=1, le=5)

    @model_validator(mode="after")
    def check_end_after_start(self):
        if self.sleep_end <= self.sleep_start:
            raise ValueError("sleep_end must be after sleep_start")
        return self


class SleepLogUpdate(BaseModel):
    sleep_start: datetime | None = None
    sleep_end: datetime | None = None
    quality_rating: int | None = Field(default=None, ge=1, le=5)


class SleepLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    sleep_start: datetime
    sleep_end: datetime
    quality_rating: int | None
    created_at: datetime