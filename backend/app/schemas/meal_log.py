import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.schemas.food_catalog import FoodListItem, ServingSizeRead
from app.schemas.meal import NutritionTotals


class MealLogItemCreate(BaseModel):
    food_id: uuid.UUID
    serving_size_id: uuid.UUID
    quantity: float = Field(gt=0, le=100)


class MealLogItemUpdate(BaseModel):
    serving_size_id: uuid.UUID | None = None
    quantity: float | None = Field(default=None, gt=0, le=100)


class MealLogCreate(BaseModel):
    meal_id: uuid.UUID | None = None
    name: str | None = Field(default=None, min_length=1, max_length=200)
    logged_at: datetime
    items: list[MealLogItemCreate] = []

    @model_validator(mode="after")
    def check_source(self):
        if self.meal_id is not None:
            if self.name is not None or self.items:
                raise ValueError("Provide either meal_id, or name and items, not both")
        else:
            if not self.name:
                raise ValueError("name is required when logging without a meal_id")
            if not self.items:
                raise ValueError("items must not be empty when logging without a meal_id")
        return self


class MealLogUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    logged_at: datetime | None = None


class MealLogItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    food: FoodListItem
    serving_size: ServingSizeRead
    quantity: float
    nutrition: NutritionTotals
    created_at: datetime


class MealLogRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    meal_id: uuid.UUID | None
    name: str
    logged_at: datetime
    items: list[MealLogItemRead]
    total_nutrition: NutritionTotals
    created_at: datetime
