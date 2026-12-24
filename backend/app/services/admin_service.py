import uuid

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.food_catalog import Food, FoodCategory, FoodNutritionFact
from app.models.user import User


class AdminActionError(Exception):
    pass


NUTRITION_FIELDS = ("calories_kcal", "protein_g", "carbs_g", "fat_g", "fiber_g", "sugar_g", "sodium_mg")


def list_users(db: Session, search: str | None = None, limit: int = 50, offset: int = 0):
    query = db.query(User)
    if search:
        query = query.filter(User.email.ilike(f"%{search}%"))
    return query.order_by(User.created_at.desc()).offset(offset).limit(limit).all()


def get_user(db: Session, user_id: uuid.UUID) -> User:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise NotFoundError("User not found")
    return user


def update_user(db: Session, acting_admin_id: uuid.UUID, target_user_id: uuid.UUID, updates: dict) -> User:
    user = get_user(db, target_user_id)

    if target_user_id == acting_admin_id:
        if updates.get("role") == "user":
            raise AdminActionError("Admins cannot demote themselves")
        if updates.get("is_active") is False:
            raise AdminActionError("Admins cannot deactivate their own account")

    for field, value in updates.items():
        if value is not None:
            setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user


def create_food_category(db: Session, name: str) -> FoodCategory:
    category = FoodCategory(name=name)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


def update_food(db: Session, food_id: uuid.UUID, updates: dict) -> Food:
    food = db.query(Food).filter(Food.id == food_id).first()
    if not food:
        raise NotFoundError("Food not found")

    for field in ("name", "category_id", "is_active"):
        if field in updates and updates[field] is not None:
            setattr(food, field, updates[field])

    nutrition_updates = {k: v for k, v in updates.items() if k in NUTRITION_FIELDS and v is not None}
    if nutrition_updates:
        if not food.nutrition_facts:
            food.nutrition_facts = FoodNutritionFact(
                food_id=food.id,
                calories_kcal=nutrition_updates.get("calories_kcal", 0),
                protein_g=nutrition_updates.get("protein_g", 0),
                carbs_g=nutrition_updates.get("carbs_g", 0),
                fat_g=nutrition_updates.get("fat_g", 0),
                fiber_g=nutrition_updates.get("fiber_g"),
                sugar_g=nutrition_updates.get("sugar_g"),
                sodium_mg=nutrition_updates.get("sodium_mg"),
                data_source="admin_curated",
                is_estimate=True,
            )
        else:
            for field, value in nutrition_updates.items():
                setattr(food.nutrition_facts, field, value)

    db.commit()
    db.refresh(food)
    return food


def list_all_foods(db: Session, search: str | None = None, limit: int = 50, offset: int = 0):
    """Like the public catalog listing, but includes deactivated foods."""
    query = db.query(Food)
    if search:
        query = query.filter(Food.name.ilike(f"%{search}%"))
    return query.order_by(Food.name).offset(offset).limit(limit).all()


def get_stats(db: Session) -> dict:
    def count(model, *filters):
        return db.query(func.count()).select_from(model).filter(*filters).scalar() or 0

    return {
        "total_users": count(User),
        "active_users": count(User, User.is_active.is_(True)),
        "verified_users": count(User, User.is_verified.is_(True)),
        "admins": count(User, User.role == "admin"),
        "total_foods": count(Food),
        "active_foods": count(Food, Food.is_active.is_(True)),
        "food_categories": count(FoodCategory),
    }
