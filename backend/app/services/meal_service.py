import uuid

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.food_catalog import Food, ServingSize
from app.models.meal import Meal, MealItem, SavedFood


def create_saved_food(db: Session, user_id: uuid.UUID, food_id: uuid.UUID) -> SavedFood:
    if not db.query(Food.id).filter(Food.id == food_id).first():
        raise NotFoundError("Food not found")

    existing = db.query(SavedFood).filter(SavedFood.user_id == user_id, SavedFood.food_id == food_id).first()
    if existing:
        return existing

    saved = SavedFood(user_id=user_id, food_id=food_id)
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return saved


def list_saved_foods(db: Session, user_id: uuid.UUID, limit: int = 50, offset: int = 0):
    return (
        db.query(SavedFood)
        .filter(SavedFood.user_id == user_id)
        .order_by(SavedFood.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_saved_food(db: Session, user_id: uuid.UUID, saved_food_id: uuid.UUID) -> SavedFood:
    saved = db.query(SavedFood).filter(SavedFood.id == saved_food_id, SavedFood.user_id == user_id).first()
    if not saved:
        raise NotFoundError("Saved food not found")
    return saved


def delete_saved_food(db: Session, user_id: uuid.UUID, saved_food_id: uuid.UUID) -> None:
    saved = get_saved_food(db, user_id, saved_food_id)
    db.delete(saved)
    db.commit()


def create_meal(db: Session, user_id: uuid.UUID, name: str) -> Meal:
    meal = Meal(user_id=user_id, name=name)
    db.add(meal)
    db.commit()
    db.refresh(meal)
    return meal


def list_meals(db: Session, user_id: uuid.UUID, limit: int = 50, offset: int = 0):
    return (
        db.query(Meal)
        .filter(Meal.user_id == user_id)
        .order_by(Meal.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_meal(db: Session, user_id: uuid.UUID, meal_id: uuid.UUID) -> Meal:
    meal = db.query(Meal).filter(Meal.id == meal_id, Meal.user_id == user_id).first()
    if not meal:
        raise NotFoundError("Meal not found")
    return meal


def update_meal(db: Session, user_id: uuid.UUID, meal_id: uuid.UUID, updates: dict) -> Meal:
    meal = get_meal(db, user_id, meal_id)
    for field, value in updates.items():
        if value is not None:
            setattr(meal, field, value)
    db.commit()
    db.refresh(meal)
    return meal


def delete_meal(db: Session, user_id: uuid.UUID, meal_id: uuid.UUID) -> None:
    meal = get_meal(db, user_id, meal_id)
    db.delete(meal)
    db.commit()


def add_meal_item(
    db: Session, user_id: uuid.UUID, meal_id: uuid.UUID, food_id: uuid.UUID, serving_size_id: uuid.UUID, quantity: float
) -> MealItem:
    get_meal(db, user_id, meal_id)

    if not db.query(Food.id).filter(Food.id == food_id).first():
        raise NotFoundError("Food not found")

    serving_size = (
        db.query(ServingSize).filter(ServingSize.id == serving_size_id, ServingSize.food_id == food_id).first()
    )
    if not serving_size:
        raise NotFoundError("Serving size not found for this food")

    item = MealItem(meal_id=meal_id, food_id=food_id, serving_size_id=serving_size_id, quantity=quantity)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def get_meal_item(db: Session, user_id: uuid.UUID, meal_id: uuid.UUID, item_id: uuid.UUID) -> MealItem:
    get_meal(db, user_id, meal_id)
    item = db.query(MealItem).filter(MealItem.id == item_id, MealItem.meal_id == meal_id).first()
    if not item:
        raise NotFoundError("Meal item not found")
    return item


def update_meal_item(
    db: Session, user_id: uuid.UUID, meal_id: uuid.UUID, item_id: uuid.UUID, updates: dict
) -> MealItem:
    item = get_meal_item(db, user_id, meal_id, item_id)

    new_serving_size_id = updates.get("serving_size_id")
    if new_serving_size_id is not None:
        serving_size = (
            db.query(ServingSize)
            .filter(ServingSize.id == new_serving_size_id, ServingSize.food_id == item.food_id)
            .first()
        )
        if not serving_size:
            raise NotFoundError("Serving size not found for this food")

    for field, value in updates.items():
        if value is not None:
            setattr(item, field, value)
    db.commit()
    db.refresh(item)
    return item


def delete_meal_item(db: Session, user_id: uuid.UUID, meal_id: uuid.UUID, item_id: uuid.UUID) -> None:
    item = get_meal_item(db, user_id, meal_id, item_id)
    db.delete(item)
    db.commit()
