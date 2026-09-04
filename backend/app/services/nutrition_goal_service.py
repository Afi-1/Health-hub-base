import uuid
from datetime import date, datetime, time, timezone

from sqlalchemy.orm import Session

from app.models.meal_log import MealLog, MealLogItem
from app.models.nutrition_calc import sum_nutrition
from app.models.nutrition_goal import NutritionGoal


def get_or_create_goal(db: Session, user_id: uuid.UUID) -> NutritionGoal:
    goal = db.query(NutritionGoal).filter(NutritionGoal.user_id == user_id).first()
    if not goal:
        goal = NutritionGoal(user_id=user_id)
        db.add(goal)
        db.commit()
        db.refresh(goal)
    return goal


def update_goal(db: Session, user_id: uuid.UUID, updates: dict) -> NutritionGoal:
    goal = get_or_create_goal(db, user_id)
    for field, value in updates.items():
        if value is not None:
            setattr(goal, field, value)
    db.commit()
    db.refresh(goal)
    return goal


def compute_progress(db: Session, user_id: uuid.UUID, target_date: date) -> dict:
    goal = get_or_create_goal(db, user_id)

    start = datetime.combine(target_date, time.min, tzinfo=timezone.utc)
    end = datetime.combine(target_date, time.max, tzinfo=timezone.utc)

    items = (
        db.query(MealLogItem)
        .join(MealLog, MealLogItem.meal_log_id == MealLog.id)
        .filter(MealLog.user_id == user_id, MealLog.logged_at >= start, MealLog.logged_at <= end)
        .all()
    )
    consumed = sum_nutrition(items)

    def remaining(goal_value, consumed_value):
        return round(float(goal_value) - consumed_value, 2) if goal_value is not None else None

    return {
        "date": target_date,
        "goal": goal,
        "consumed": consumed,
        "remaining_calories_kcal": remaining(goal.calories_kcal, consumed["calories_kcal"]),
        "remaining_protein_g": remaining(goal.protein_g, consumed["protein_g"]),
        "remaining_carbs_g": remaining(goal.carbs_g, consumed["carbs_g"]),
        "remaining_fat_g": remaining(goal.fat_g, consumed["fat_g"]),
    }
