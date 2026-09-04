import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import NotFoundError
from app.db.session import get_db
from app.models.user import User
from app.schemas.meal import (
    MealCreate,
    MealItemCreate,
    MealItemRead,
    MealItemUpdate,
    MealRead,
    MealUpdate,
    SavedFoodCreate,
    SavedFoodRead,
)
from app.services.meal_service import (
    add_meal_item,
    create_meal,
    create_saved_food,
    delete_meal,
    delete_meal_item,
    delete_saved_food,
    get_meal,
    list_meals,
    list_saved_foods,
    update_meal,
    update_meal_item,
)

saved_food_router = APIRouter(prefix="/saved-foods", tags=["meal-builder"])
meal_router = APIRouter(prefix="/meals", tags=["meal-builder"])


@saved_food_router.post("", response_model=SavedFoodRead, status_code=201)
def save_food(payload: SavedFoodCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        return create_saved_food(db, user.id, payload.food_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Food not found")


@saved_food_router.get("", response_model=list[SavedFoodRead])
def get_saved_foods(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_saved_foods(db, user.id, limit, offset)


@saved_food_router.delete("/{saved_food_id}", status_code=204)
def remove_saved_food(
    saved_food_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        delete_saved_food(db, user.id, saved_food_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Saved food not found")


@meal_router.post("", response_model=MealRead, status_code=201)
def log_meal(payload: MealCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return create_meal(db, user.id, payload.name)


@meal_router.get("", response_model=list[MealRead])
def get_meals(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_meals(db, user.id, limit, offset)


@meal_router.get("/{meal_id}", response_model=MealRead)
def get_single_meal(meal_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        return get_meal(db, user.id, meal_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Meal not found")


@meal_router.patch("/{meal_id}", response_model=MealRead)
def edit_meal(
    meal_id: uuid.UUID,
    payload: MealUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_meal(db, user.id, meal_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Meal not found")


@meal_router.delete("/{meal_id}", status_code=204)
def remove_meal(meal_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        delete_meal(db, user.id, meal_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Meal not found")


@meal_router.post("/{meal_id}/items", response_model=MealItemRead, status_code=201)
def add_item_to_meal(
    meal_id: uuid.UUID,
    payload: MealItemCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return add_meal_item(db, user.id, meal_id, payload.food_id, payload.serving_size_id, payload.quantity)
    except NotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@meal_router.patch("/{meal_id}/items/{item_id}", response_model=MealItemRead)
def edit_meal_item(
    meal_id: uuid.UUID,
    item_id: uuid.UUID,
    payload: MealItemUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_meal_item(db, user.id, meal_id, item_id, payload.model_dump(exclude_unset=True))
    except NotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@meal_router.delete("/{meal_id}/items/{item_id}", status_code=204)
def remove_meal_item(
    meal_id: uuid.UUID,
    item_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        delete_meal_item(db, user.id, meal_id, item_id)
    except NotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
