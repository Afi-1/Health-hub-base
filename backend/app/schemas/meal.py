import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.food_catalog import FoodListItem, ServingSizeRead


class NutritionTotals(BaseModel):
    calories_kcal: float
    protein_g: float
    carbs_g: float
    fat_g: float
    fiber_g: float
    sugar_g: float
    sodium_mg: float


class SavedFoodCreate(BaseModel):
    food_id: uuid.UUID


class SavedFoodRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    food: FoodListItem
    created_at: datetime


class MealCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)


class MealUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)


class MealItemCreate(BaseModel):
    food_id: uuid.UUID
    serving_size_id: uuid.UUID
    quantity: float = Field(gt=0, le=100)


class MealItemUpdate(BaseModel):
    serving_size_id: uuid.UUID | None = None
    quantity: float | None = Field(default=None, gt=0, le=100)


class MealItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    food: FoodListItem
    serving_size: ServingSizeRead
    quantity: float
    nutrition: NutritionTotals
    created_at: datetime


class MealRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    items: list[MealItemRead]
    total_nutrition: NutritionTotals
    created_at: datetime
