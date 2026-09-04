import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.core.exceptions import NotFoundError
from app.db.session import get_db
from app.models.user import User
from app.schemas.meal_log import (
    MealLogCreate,
    MealLogItemCreate,
    MealLogItemRead,
    MealLogItemUpdate,
    MealLogRead,
    MealLogUpdate,
)
from app.services.meal_log_service import (
    add_meal_log_item,
    create_ad_hoc_meal_log,
    create_meal_log_from_template,
    delete_meal_log,
    delete_meal_log_item,
    get_meal_log,
    list_meal_logs,
    update_meal_log,
    update_meal_log_item,
)

router = APIRouter(prefix="/meal-logs", tags=["meal-logging"])


@router.post("", response_model=MealLogRead, status_code=201)
def log_meal_consumption(
    payload: MealLogCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        if payload.meal_id is not None:
            return create_meal_log_from_template(db, user.id, payload.meal_id, payload.logged_at)
        return create_ad_hoc_meal_log(db, user.id, payload.name, payload.logged_at, payload.items)
    except NotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("", response_model=list[MealLogRead])
def get_meal_logs(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_meal_logs(db, user.id, limit, offset)


@router.get("/{log_id}", response_model=MealLogRead)
def get_single_meal_log(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        return get_meal_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Meal log not found")


@router.patch("/{log_id}", response_model=MealLogRead)
def edit_meal_log(
    log_id: uuid.UUID,
    payload: MealLogUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_meal_log(db, user.id, log_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Meal log not found")


@router.delete("/{log_id}", status_code=204)
def remove_meal_log(log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        delete_meal_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Meal log not found")


@router.post("/{log_id}/items", response_model=MealLogItemRead, status_code=201)
def add_item_to_meal_log(
    log_id: uuid.UUID,
    payload: MealLogItemCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return add_meal_log_item(db, user.id, log_id, payload.food_id, payload.serving_size_id, payload.quantity)
    except NotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.patch("/{log_id}/items/{item_id}", response_model=MealLogItemRead)
def edit_meal_log_item(
    log_id: uuid.UUID,
    item_id: uuid.UUID,
    payload: MealLogItemUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_meal_log_item(db, user.id, log_id, item_id, payload.model_dump(exclude_unset=True))
    except NotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.delete("/{log_id}/items/{item_id}", status_code=204)
def remove_meal_log_item(
    log_id: uuid.UUID,
    item_id: uuid.UUID,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        delete_meal_log_item(db, user.id, log_id, item_id)
    except NotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
