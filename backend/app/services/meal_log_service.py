import uuid

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError
from app.models.food_catalog import Food, ServingSize
from app.models.meal import Meal
from app.models.meal_log import MealLog, MealLogItem
from app.schemas.meal_log import MealLogItemCreate


def create_meal_log_from_template(db: Session, user_id: uuid.UUID, meal_id: uuid.UUID, logged_at) -> MealLog:
    meal = db.query(Meal).filter(Meal.id == meal_id, Meal.user_id == user_id).first()
    if not meal:
        raise NotFoundError("Meal not found")

    log = MealLog(user_id=user_id, meal_id=meal.id, name=meal.name, logged_at=logged_at)
    db.add(log)
    db.flush()

    for item in meal.items:
        db.add(
            MealLogItem(
                meal_log_id=log.id,
                food_id=item.food_id,
                serving_size_id=item.serving_size_id,
                quantity=item.quantity,
            )
        )

    db.commit()
    db.refresh(log)
    return log


def create_ad_hoc_meal_log(
    db: Session, user_id: uuid.UUID, name: str, logged_at, items: list[MealLogItemCreate]
) -> MealLog:
    for entry in items:
        if not db.query(Food.id).filter(Food.id == entry.food_id).first():
            raise NotFoundError("Food not found")
        if not (
            db.query(ServingSize.id)
            .filter(ServingSize.id == entry.serving_size_id, ServingSize.food_id == entry.food_id)
            .first()
        ):
            raise NotFoundError("Serving size not found for this food")

    log = MealLog(user_id=user_id, meal_id=None, name=name, logged_at=logged_at)
    db.add(log)
    db.flush()

    for entry in items:
        db.add(
            MealLogItem(
                meal_log_id=log.id,
                food_id=entry.food_id,
                serving_size_id=entry.serving_size_id,
                quantity=entry.quantity,
            )
        )

    db.commit()
    db.refresh(log)
    return log


def list_meal_logs(db: Session, user_id: uuid.UUID, limit: int = 50, offset: int = 0):
    return (
        db.query(MealLog)
        .filter(MealLog.user_id == user_id)
        .order_by(MealLog.logged_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_meal_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> MealLog:
    log = db.query(MealLog).filter(MealLog.id == log_id, MealLog.user_id == user_id).first()
    if not log:
        raise NotFoundError("Meal log not found")
    return log


def update_meal_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID, updates: dict) -> MealLog:
    log = get_meal_log(db, user_id, log_id)
    for field, value in updates.items():
        if value is not None:
            setattr(log, field, value)
    db.commit()
    db.refresh(log)
    return log


def delete_meal_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> None:
    log = get_meal_log(db, user_id, log_id)
    db.delete(log)
    db.commit()


def add_meal_log_item(
    db: Session, user_id: uuid.UUID, log_id: uuid.UUID, food_id: uuid.UUID, serving_size_id: uuid.UUID, quantity: float
) -> MealLogItem:
    get_meal_log(db, user_id, log_id)

    if not db.query(Food.id).filter(Food.id == food_id).first():
        raise NotFoundError("Food not found")

    serving_size = (
        db.query(ServingSize).filter(ServingSize.id == serving_size_id, ServingSize.food_id == food_id).first()
    )
    if not serving_size:
        raise NotFoundError("Serving size not found for this food")

    item = MealLogItem(meal_log_id=log_id, food_id=food_id, serving_size_id=serving_size_id, quantity=quantity)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def get_meal_log_item(db: Session, user_id: uuid.UUID, log_id: uuid.UUID, item_id: uuid.UUID) -> MealLogItem:
    get_meal_log(db, user_id, log_id)
    item = db.query(MealLogItem).filter(MealLogItem.id == item_id, MealLogItem.meal_log_id == log_id).first()
    if not item:
        raise NotFoundError("Meal log item not found")
    return item


def update_meal_log_item(
    db: Session, user_id: uuid.UUID, log_id: uuid.UUID, item_id: uuid.UUID, updates: dict
) -> MealLogItem:
    item = get_meal_log_item(db, user_id, log_id, item_id)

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


def delete_meal_log_item(db: Session, user_id: uuid.UUID, log_id: uuid.UUID, item_id: uuid.UUID) -> None:
    item = get_meal_log_item(db, user_id, log_id, item_id)
    db.delete(item)
    db.commit()
