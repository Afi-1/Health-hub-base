import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.core.dependencies import require_admin
from app.core.exceptions import NotFoundError
from app.db.session import get_db
from app.models.user import User
from app.schemas.admin import (
    AdminFoodCategoryCreate,
    AdminFoodListItem,
    AdminFoodUpdate,
    AdminStats,
    AdminUserRead,
    AdminUserUpdate,
)
from app.schemas.food_catalog import FoodCategoryRead, FoodDetailRead
from app.services.admin_service import (
    AdminActionError,
    create_food_category,
    get_stats,
    get_user,
    list_all_foods,
    list_users,
    update_food,
    update_user,
)

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats", response_model=AdminStats)
def admin_stats(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return get_stats(db)


@router.get("/foods", response_model=list[AdminFoodListItem])
def admin_list_foods(
    search: str | None = Query(default=None),
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list_all_foods(db, search, limit, offset)


@router.get("/users", response_model=list[AdminUserRead])
def get_users(
    search: str | None = Query(default=None),
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return list_users(db, search, limit, offset)


@router.get("/users/{user_id}", response_model=AdminUserRead)
def get_single_user(
    user_id: uuid.UUID, admin: User = Depends(require_admin), db: Session = Depends(get_db)
):
    try:
        return get_user(db, user_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="User not found")


@router.patch("/users/{user_id}", response_model=AdminUserRead)
def edit_user(
    user_id: uuid.UUID,
    payload: AdminUserUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        return update_user(db, admin.id, user_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="User not found")
    except AdminActionError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/food-categories", response_model=FoodCategoryRead, status_code=201)
def add_food_category(
    payload: AdminFoodCategoryCreate, admin: User = Depends(require_admin), db: Session = Depends(get_db)
):
    return create_food_category(db, payload.name)


@router.patch("/foods/{food_id}", response_model=FoodDetailRead)
def edit_food(
    food_id: uuid.UUID,
    payload: AdminFoodUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        return update_food(db, food_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Food not found")
