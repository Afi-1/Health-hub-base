import uuid

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.food_catalog import Food, FoodCategory


def list_foods(db: Session, search: str | None = None, category_id: uuid.UUID | None = None, limit: int = 50, offset: int = 0):
    query = db.query(Food).filter(Food.is_active.is_(True))
    if search:
        query = query.filter(Food.name.ilike(f"%{search}%"))
    if category_id:
        query = query.filter(Food.category_id == category_id)
    return query.order_by(Food.name.asc()).offset(offset).limit(limit).all()


def get_food(db: Session, food_id: uuid.UUID) -> Food:
    food = db.query(Food).filter(Food.id == food_id).first()
    if not food:
        raise NotFoundError("Food not found")
    return food


def list_food_categories(db: Session):
    return db.query(FoodCategory).order_by(FoodCategory.name.asc()).all()
