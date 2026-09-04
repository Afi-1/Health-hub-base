from datetime import date, datetime, timezone

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.nutrition_goal import NutritionGoalRead, NutritionGoalUpdate, NutritionProgressRead
from app.services.nutrition_goal_service import compute_progress, get_or_create_goal, update_goal

router = APIRouter(prefix="/nutrition-goals", tags=["nutrition-goals"])


@router.get("/me", response_model=NutritionGoalRead)
def get_my_nutrition_goal(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_or_create_goal(db, user.id)


@router.patch("/me", response_model=NutritionGoalRead)
def edit_my_nutrition_goal(
    payload: NutritionGoalUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return update_goal(db, user.id, payload.model_dump(exclude_unset=True))


@router.get("/progress", response_model=NutritionProgressRead)
def get_nutrition_progress(
    target_date: date = Query(default_factory=lambda: datetime.now(timezone.utc).date(), alias="date"),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return compute_progress(db, user.id, target_date)
