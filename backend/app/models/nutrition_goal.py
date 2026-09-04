import uuid
from datetime import datetime, timezone

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Numeric
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class NutritionGoal(Base):
    __tablename__ = "nutrition_goals"
    __table_args__ = (
        CheckConstraint("calories_kcal IS NULL OR calories_kcal > 0", name="ck_nutrition_goal_calories_positive"),
        CheckConstraint("protein_g IS NULL OR protein_g >= 0", name="ck_nutrition_goal_protein_nonnegative"),
        CheckConstraint("carbs_g IS NULL OR carbs_g >= 0", name="ck_nutrition_goal_carbs_nonnegative"),
        CheckConstraint("fat_g IS NULL OR fat_g >= 0", name="ck_nutrition_goal_fat_nonnegative"),
    )

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False, index=True
    )
    calories_kcal: Mapped[float | None] = mapped_column(Numeric(7, 2), nullable=True)
    protein_g: Mapped[float | None] = mapped_column(Numeric(6, 2), nullable=True)
    carbs_g: Mapped[float | None] = mapped_column(Numeric(6, 2), nullable=True)
    fat_g: Mapped[float | None] = mapped_column(Numeric(6, 2), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
