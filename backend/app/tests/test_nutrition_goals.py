from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.db.session import SessionLocal
from app.main import app
from app.models.food_catalog import Food, FoodNutritionFact, ServingSize

client = TestClient(app)


def _auth_headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _seed_food_with_serving(name="Beans Stew", grams=150, label="1 bowl"):
    db = SessionLocal()
    try:
        food = Food(name=name)
        db.add(food)
        db.flush()

        db.add(
            FoodNutritionFact(
                food_id=food.id,
                calories_kcal=200,
                protein_g=10,
                carbs_g=20,
                fat_g=5,
                fiber_g=2,
                sugar_g=1,
                sodium_mg=100,
                data_source="admin_curated",
                is_estimate=True,
            )
        )
        serving = ServingSize(food_id=food.id, label=label, grams=grams)
        db.add(serving)
        db.commit()
        return food.id, serving.id
    finally:
        db.close()


def test_goal_requires_auth():
    assert client.get("/api/v1/nutrition-goals/me").status_code == 401


def test_get_goal_auto_creates_empty_goal():
    headers = _auth_headers("ng1@example.com")
    r = client.get("/api/v1/nutrition-goals/me", headers=headers)
    assert r.status_code == 200
    body = r.json()
    assert body["calories_kcal"] is None
    assert body["protein_g"] is None


def test_update_goal():
    headers = _auth_headers("ng2@example.com")
    r = client.patch(
        "/api/v1/nutrition-goals/me",
        json={"calories_kcal": 2200, "protein_g": 140, "carbs_g": 250, "fat_g": 70},
        headers=headers,
    )
    assert r.status_code == 200
    body = r.json()
    assert body["calories_kcal"] == 2200
    assert body["protein_g"] == 140

    r = client.get("/api/v1/nutrition-goals/me", headers=headers)
    assert r.json()["calories_kcal"] == 2200


def test_goal_rejects_invalid_values():
    headers = _auth_headers("ng3@example.com")
    r = client.patch("/api/v1/nutrition-goals/me", json={"calories_kcal": 0}, headers=headers)
    assert r.status_code == 422
    r = client.patch("/api/v1/nutrition-goals/me", json={"protein_g": -5}, headers=headers)
    assert r.status_code == 422


def test_progress_with_no_logs_shows_zero_consumed():
    headers = _auth_headers("ng4@example.com")
    client.patch("/api/v1/nutrition-goals/me", json={"calories_kcal": 2000}, headers=headers)

    today = datetime.now(timezone.utc).date().isoformat()
    r = client.get("/api/v1/nutrition-goals/progress", params={"date": today}, headers=headers)
    assert r.status_code == 200
    body = r.json()
    assert body["consumed"]["calories_kcal"] == 0
    assert body["remaining_calories_kcal"] == 2000


def test_progress_reflects_logged_meals():
    headers = _auth_headers(f"ng5-{datetime.now(timezone.utc).timestamp()}@example.com")
    food_id, serving_size_id = _seed_food_with_serving()
    client.patch("/api/v1/nutrition-goals/me", json={"calories_kcal": 2000}, headers=headers)

    now = datetime.now(timezone.utc)
    client.post(
        "/api/v1/meal-logs",
        json={
            "name": "Lunch",
            "logged_at": now.isoformat(),
            "items": [{"food_id": str(food_id), "serving_size_id": str(serving_size_id), "quantity": 1}],
        },
        headers=headers,
    )

    r = client.get(
        "/api/v1/nutrition-goals/progress", params={"date": now.date().isoformat()}, headers=headers
    )
    assert r.status_code == 200
    body = r.json()
    assert body["consumed"]["calories_kcal"] == 300
    assert body["remaining_calories_kcal"] == 1700


def test_progress_remaining_is_null_when_goal_unset():
    headers = _auth_headers("ng6@example.com")
    today = datetime.now(timezone.utc).date().isoformat()
    r = client.get("/api/v1/nutrition-goals/progress", params={"date": today}, headers=headers)
    assert r.status_code == 200
    assert r.json()["remaining_calories_kcal"] is None
