import uuid
from datetime import datetime, timezone

from sqlalchemy import Boolean, CheckConstraint, DateTime, Enum, ForeignKey, Numeric, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base

ALLERGENS = ("milk", "eggs", "fish", "shellfish", "tree_nuts", "peanuts", "wheat", "soybeans", "sesame")
DATA_SOURCES = ("external_api", "admin_curated", "user_entered")


class FoodCategory(Base):
    __tablename__ = "food_categories"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )


class Food(Base):
    __tablename__ = "foods"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    category_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("food_categories.id", ondelete="SET NULL"), nullable=True, index=True
    )
    external_id: Mapped[str | None] = mapped_column(String(64), nullable=True)
    external_source_name: Mapped[str | None] = mapped_column(String(50), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    __table_args__ = (
        UniqueConstraint("external_id", "external_source_name", name="uq_food_external_source"),
    )

    category: Mapped["FoodCategory | None"] = relationship(lazy="joined")
    nutrition_facts: Mapped["FoodNutritionFact | None"] = relationship(uselist=False, lazy="joined")
    micronutrients: Mapped[list["FoodMicronutrient"]] = relationship(lazy="selectin")
    allergens: Mapped[list["FoodAllergen"]] = relationship(lazy="selectin")
    serving_sizes: Mapped[list["ServingSize"]] = relationship(lazy="selectin")


class ServingSize(Base):
    __tablename__ = "serving_sizes"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    food_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("foods.id", ondelete="CASCADE"), nullable=False, index=True
    )
    label: Mapped[str] = mapped_column(String(50), nullable=False)
    grams: Mapped[float] = mapped_column(Numeric(7, 2), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    __table_args__ = (CheckConstraint("grams > 0", name="ck_serving_size_grams_positive"),)


class FoodNutritionFact(Base):
    __tablename__ = "food_nutrition_facts"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    food_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("foods.id", ondelete="CASCADE"), nullable=False, unique=True, index=True
    )
    calories_kcal: Mapped[float] = mapped_column(Numeric(7, 2), nullable=False)
    protein_g: Mapped[float] = mapped_column(Numeric(6, 2), nullable=False)
    carbs_g: Mapped[float] = mapped_column(Numeric(6, 2), nullable=False)
    fat_g: Mapped[float] = mapped_column(Numeric(6, 2), nullable=False)
    fiber_g: Mapped[float | None] = mapped_column(Numeric(6, 2), nullable=True)
    sugar_g: Mapped[float | None] = mapped_column(Numeric(6, 2), nullable=True)
    sodium_mg: Mapped[float | None] = mapped_column(Numeric(7, 2), nullable=True)
    data_source: Mapped[str] = mapped_column(Enum(*DATA_SOURCES, name="food_data_source"), nullable=False)
    is_estimate: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    __table_args__ = (
        CheckConstraint("calories_kcal >= 0", name="ck_nutrition_calories_nonnegative"),
        CheckConstraint("protein_g >= 0", name="ck_nutrition_protein_nonnegative"),
        CheckConstraint("carbs_g >= 0", name="ck_nutrition_carbs_nonnegative"),
        CheckConstraint("fat_g >= 0", name="ck_nutrition_fat_nonnegative"),
    )


class FoodMicronutrient(Base):
    __tablename__ = "food_micronutrients"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    food_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("foods.id", ondelete="CASCADE"), nullable=False, index=True
    )
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    amount: Mapped[float] = mapped_column(Numeric(8, 3), nullable=False)
    unit: Mapped[str] = mapped_column(String(20), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    __table_args__ = (UniqueConstraint("food_id", "name", name="uq_food_micronutrient_name"),)


class FoodAllergen(Base):
    __tablename__ = "food_allergens"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    food_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("foods.id", ondelete="CASCADE"), nullable=False, index=True
    )
    allergen: Mapped[str] = mapped_column(Enum(*ALLERGENS, name="food_allergen"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    __table_args__ = (UniqueConstraint("food_id", "allergen", name="uq_food_allergen"),)
