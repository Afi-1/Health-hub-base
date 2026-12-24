from sqlalchemy.orm import Session

from app.integrations.nutrition_provider import NutritionProvider, NutritionSearchResult
from app.models.food_catalog import Food, FoodAllergen, FoodMicronutrient, FoodNutritionFact, ServingSize
from app.schemas.nutrition_import import AdminFoodCreate


def search_external_foods(provider: NutritionProvider, query: str, limit: int = 25) -> list[NutritionSearchResult]:
    return provider.search(query, limit)


def import_external_food(db: Session, provider: NutritionProvider, external_id: str) -> Food:
    existing = (
        db.query(Food)
        .filter(Food.external_id == external_id, Food.external_source_name == provider.source_name)
        .first()
    )
    if existing:
        return existing

    details = provider.get_details(external_id)

    food = Food(name=details.name, external_id=external_id, external_source_name=provider.source_name)
    db.add(food)
    db.flush()

    db.add(
        FoodNutritionFact(
            food_id=food.id,
            calories_kcal=details.calories_kcal,
            protein_g=details.protein_g,
            carbs_g=details.carbs_g,
            fat_g=details.fat_g,
            fiber_g=details.fiber_g,
            sugar_g=details.sugar_g,
            sodium_mg=details.sodium_mg,
            data_source="external_api",
            is_estimate=False,
        )
    )
    for micro in details.micronutrients:
        db.add(FoodMicronutrient(food_id=food.id, name=micro.name, amount=micro.amount, unit=micro.unit))
    for serving in details.serving_sizes:
        db.add(ServingSize(food_id=food.id, label=serving.label, grams=serving.grams))
    # Nutrition facts are per 100 g, and logging requires a serving size, so always offer
    # a plain "100 g" option (many USDA records ship without portion data).
    if not any(abs(s.grams - 100) < 0.01 for s in details.serving_sizes):
        db.add(ServingSize(food_id=food.id, label="100 g", grams=100))

    db.commit()
    db.refresh(food)
    return food


def create_admin_curated_food(db: Session, payload: AdminFoodCreate) -> Food:
    food = Food(name=payload.name, category_id=payload.category_id)
    db.add(food)
    db.flush()

    db.add(
        FoodNutritionFact(
            food_id=food.id,
            calories_kcal=payload.calories_kcal,
            protein_g=payload.protein_g,
            carbs_g=payload.carbs_g,
            fat_g=payload.fat_g,
            fiber_g=payload.fiber_g,
            sugar_g=payload.sugar_g,
            sodium_mg=payload.sodium_mg,
            data_source="admin_curated",
            is_estimate=True,
        )
    )
    for micro in payload.micronutrients:
        db.add(FoodMicronutrient(food_id=food.id, name=micro.name, amount=micro.amount, unit=micro.unit))
    for allergen in payload.allergens:
        db.add(FoodAllergen(food_id=food.id, allergen=allergen))
    for serving in payload.serving_sizes:
        db.add(ServingSize(food_id=food.id, label=serving.label, grams=serving.grams))

    db.commit()
    db.refresh(food)
    return food
