import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

from typing import Literal

class WaterIntakeLogCreate(BaseModel):
    amount_ml: int = Field(gt=0, le=5000)
    logged_at: datetime


class WaterIntakeLogUpdate(BaseModel):
    amount_ml: int | None = Field(default=None, gt=0, le=5000)
    logged_at: datetime | None = None


class WaterIntakeLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    amount_ml: int
    logged_at: datetime
    created_at: datetime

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

class ExerciseLogCreate(BaseModel):
    activity_type: str = Field(min_length=1, max_length=100)
    duration_minutes: int = Field(gt=0)
    intensity: Literal["low", "moderate", "high"] | None = None
    logged_at: datetime


class ExerciseLogUpdate(BaseModel):
    activity_type: str | None = Field(default=None, min_length=1, max_length=100)
    duration_minutes: int | None = Field(default=None, gt=0)
    intensity: Literal["low", "moderate", "high"] | None = None
    logged_at: datetime | None = None


class ExerciseLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    activity_type: str
    duration_minutes: int
    intensity: str | None
    logged_at: datetime
    created_at: datetime    

class WeightLogCreate(BaseModel):
    weight_kg: float = Field(gt=0, le=500)
    logged_at: datetime


class WeightLogUpdate(BaseModel):
    weight_kg: float | None = Field(default=None, gt=0, le=500)
    logged_at: datetime | None = None


class WeightLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    weight_kg: float
    logged_at: datetime
    created_at: datetime    

class MoodCheckinCreate(BaseModel):
    mood_rating: int = Field(ge=1, le=5)
    notes: str | None = Field(default=None, max_length=2000)
    logged_at: datetime


class MoodCheckinUpdate(BaseModel):
    mood_rating: int | None = Field(default=None, ge=1, le=5)
    notes: str | None = Field(default=None, max_length=2000)
    logged_at: datetime | None = None


class MoodCheckinRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    mood_rating: int
    notes: str | None
    logged_at: datetime
    created_at: datetime

class SymptomJournalEntryCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    severity: int | None = Field(default=None, ge=1, le=5)
    logged_at: datetime


class SymptomJournalEntryUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    severity: int | None = Field(default=None, ge=1, le=5)
    logged_at: datetime | None = None


class SymptomJournalEntryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    title: str
    description: str | None
    severity: int | None
    logged_at: datetime
    created_at: datetime