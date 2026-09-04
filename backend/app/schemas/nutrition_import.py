import uuid
from typing import Literal

from pydantic import BaseModel, Field

from app.models.food_catalog import ALLERGENS

AllergenLiteral = Literal[ALLERGENS]


class ExternalFoodSearchResult(BaseModel):
    external_id: str
    name: str


class AdminFoodMicronutrientCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    amount: float = Field(ge=0)
    unit: str = Field(min_length=1, max_length=20)


class AdminFoodServingSizeCreate(BaseModel):
    label: str = Field(min_length=1, max_length=50)
    grams: float = Field(gt=0)


class AdminFoodCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    category_id: uuid.UUID | None = None
    calories_kcal: float = Field(ge=0)
    protein_g: float = Field(ge=0)
    carbs_g: float = Field(ge=0)
    fat_g: float = Field(ge=0)
    fiber_g: float | None = Field(default=None, ge=0)
    sugar_g: float | None = Field(default=None, ge=0)
    sodium_mg: float | None = Field(default=None, ge=0)
    micronutrients: list[AdminFoodMicronutrientCreate] = []
    allergens: list[AllergenLiteral] = []
    serving_sizes: list[AdminFoodServingSizeCreate] = []
