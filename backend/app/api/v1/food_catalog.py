import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, require_admin
from app.core.exceptions import NotFoundError
from app.db.session import get_db
from app.integrations.nutrition_provider import NutritionProvider, ProviderError, ProviderNotFoundError
from app.integrations.usda_provider import USDAProvider
from app.models.user import User
from app.schemas.food_catalog import FoodCategoryRead, FoodDetailRead, FoodListItem
from app.schemas.nutrition_import import AdminFoodCreate, ExternalFoodSearchResult
from app.services.food_catalog_service import get_food, list_food_categories, list_foods
from app.services.nutrition_import_service import create_admin_curated_food, import_external_food, search_external_foods

router = APIRouter(prefix="/foods", tags=["food-catalog"])
category_router = APIRouter(prefix="/food-categories", tags=["food-catalog"])


@category_router.get("", response_model=list[FoodCategoryRead])
def get_food_categories(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return list_food_categories(db)


def get_nutrition_provider() -> NutritionProvider:
    return USDAProvider()


@router.get("", response_model=list[FoodListItem])
def get_foods(
    search: str | None = Query(default=None),
    category_id: uuid.UUID | None = Query(default=None),
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_foods(db, search, category_id, limit, offset)


@router.get("/external-search", response_model=list[ExternalFoodSearchResult])
def search_foods_externally(
    q: str = Query(min_length=1),
    limit: int = Query(default=25, le=50),
    user: User = Depends(get_current_user),
    provider: NutritionProvider = Depends(get_nutrition_provider),
):
    try:
        return search_external_foods(provider, q, limit)
    except ProviderError:
        raise HTTPException(status_code=502, detail="Nutrition provider request failed")


@router.post("/external-import/{external_id}", response_model=FoodDetailRead, status_code=201)
def import_food_from_external_provider(
    external_id: str,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    provider: NutritionProvider = Depends(get_nutrition_provider),
):
    try:
        return import_external_food(db, provider, external_id)
    except ProviderNotFoundError:
        raise HTTPException(status_code=404, detail="Food not found in provider catalog")
    except ProviderError:
        raise HTTPException(status_code=502, detail="Nutrition provider request failed")


@router.post("/admin", response_model=FoodDetailRead, status_code=201)
def create_admin_food(
    payload: AdminFoodCreate,
    user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return create_admin_curated_food(db, payload)


@router.get("/{food_id}", response_model=FoodDetailRead)
def get_single_food(
    food_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        return get_food(db, food_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Food not found")
