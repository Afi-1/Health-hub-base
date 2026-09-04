from fastapi.testclient import TestClient

from app.db.session import SessionLocal
from app.main import app
from app.models.food_catalog import Food, FoodAllergen, FoodCategory, FoodMicronutrient, FoodNutritionFact, ServingSize

client = TestClient(app)


def _auth_headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _seed_jollof_rice():
    db = SessionLocal()
    try:
        category = FoodCategory(name=f"Grains-{id(db)}")
        db.add(category)
        db.flush()

        food = Food(name="Jollof Rice", category_id=category.id)
        db.add(food)
        db.flush()

        db.add(
            FoodNutritionFact(
                food_id=food.id,
                calories_kcal=210,
                protein_g=4.5,
                carbs_g=38,
                fat_g=5,
                fiber_g=1.2,
                sugar_g=2,
                sodium_mg=380,
                data_source="admin_curated",
                is_estimate=True,
            )
        )
        db.add(FoodMicronutrient(food_id=food.id, name="Vitamin C", amount=8.5, unit="mg"))
        db.add(FoodAllergen(food_id=food.id, allergen="fish"))
        db.add(ServingSize(food_id=food.id, label="1 cup", grams=158))

        db.commit()
        return food.id, category.id
    finally:
        db.close()


def _seed_plain_food(name="Plain Rice", category_id=None):
    db = SessionLocal()
    try:
        food = Food(name=name, category_id=category_id)
        db.add(food)
        db.commit()
        return food.id
    finally:
        db.close()


def test_list_foods_requires_auth():
    r = client.get("/api/v1/foods")
    assert r.status_code == 401


def test_list_and_search_foods():
    headers = _auth_headers("fc1@example.com")
    food_id, category_id = _seed_jollof_rice()

    r = client.get("/api/v1/foods", params={"search": "Jollof"}, headers=headers)
    assert r.status_code == 200
    names = [f["name"] for f in r.json()]
    assert "Jollof Rice" in names

    r = client.get("/api/v1/foods", params={"category_id": str(category_id)}, headers=headers)
    assert r.status_code == 200
    assert any(f["id"] == str(food_id) for f in r.json())


def test_get_food_detail_with_nested_nutrition():
    headers = _auth_headers("fc2@example.com")
    food_id, _ = _seed_jollof_rice()

    r = client.get(f"/api/v1/foods/{food_id}", headers=headers)
    assert r.status_code == 200
    body = r.json()
    assert body["name"] == "Jollof Rice"
    assert body["nutrition_facts"]["calories_kcal"] == 210
    assert body["nutrition_facts"]["data_source"] == "admin_curated"
    assert body["nutrition_facts"]["is_estimate"] is True
    assert body["micronutrients"][0]["name"] == "Vitamin C"
    assert body["allergens"] == ["fish"]
    assert body["serving_sizes"][0]["label"] == "1 cup"
    assert body["category"]["name"].startswith("Grains-")


def test_get_food_detail_without_nutrition_facts_returns_nulls():
    headers = _auth_headers("fc3@example.com")
    food_id = _seed_plain_food()

    r = client.get(f"/api/v1/foods/{food_id}", headers=headers)
    assert r.status_code == 200
    body = r.json()
    assert body["nutrition_facts"] is None
    assert body["micronutrients"] == []
    assert body["allergens"] == []
    assert body["serving_sizes"] == []
    assert body["category"] is None


def test_get_nonexistent_food_returns_404():
    headers = _auth_headers("fc4@example.com")
    r = client.get("/api/v1/foods/00000000-0000-0000-0000-000000000000", headers=headers)
    assert r.status_code == 404
