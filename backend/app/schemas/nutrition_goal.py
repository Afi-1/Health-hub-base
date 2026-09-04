import uuid
from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.meal import NutritionTotals


class NutritionGoalUpdate(BaseModel):
    calories_kcal: float | None = Field(default=None, gt=0)
    protein_g: float | None = Field(default=None, ge=0)
    carbs_g: float | None = Field(default=None, ge=0)
    fat_g: float | None = Field(default=None, ge=0)


class NutritionGoalRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    calories_kcal: float | None
    protein_g: float | None
    carbs_g: float | None
    fat_g: float | None
    created_at: datetime


class NutritionProgressRead(BaseModel):
    date: date
    goal: NutritionGoalRead
    consumed: NutritionTotals
    remaining_calories_kcal: float | None
    remaining_protein_g: float | None
    remaining_carbs_g: float | None
    remaining_fat_g: float | None
