import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator


class FoodCategoryRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str


class ServingSizeRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    label: str
    grams: float


class FoodNutritionFactRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    calories_kcal: float
    protein_g: float
    carbs_g: float
    fat_g: float
    fiber_g: float | None
    sugar_g: float | None
    sodium_mg: float | None
    data_source: str
    is_estimate: bool


class FoodMicronutrientRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    name: str
    amount: float
    unit: str


class FoodListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    category: FoodCategoryRead | None
    created_at: datetime


class FoodDetailRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    name: str
    category: FoodCategoryRead | None
    nutrition_facts: FoodNutritionFactRead | None
    micronutrients: list[FoodMicronutrientRead]
    allergens: list[str]
    serving_sizes: list[ServingSizeRead]
    created_at: datetime

    @field_validator("allergens", mode="before")
    @classmethod
    def _extract_allergen_values(cls, v):
        return [item.allergen if hasattr(item, "allergen") else item for item in v]
