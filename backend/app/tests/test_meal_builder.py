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


def test_save_food_and_list():
    headers = _auth_headers("mb1@example.com")
    food_id, _ = _seed_food_with_serving()

    r = client.post("/api/v1/saved-foods", json={"food_id": str(food_id)}, headers=headers)
    assert r.status_code == 201
    assert r.json()["food"]["id"] == str(food_id)

    r = client.get("/api/v1/saved-foods", headers=headers)
    assert r.status_code == 200
    matches = [s for s in r.json() if s["food"]["id"] == str(food_id)]
    assert len(matches) == 1


def test_save_food_is_idempotent():
    headers = _auth_headers("mb2@example.com")
    food_id, _ = _seed_food_with_serving()

    first = client.post("/api/v1/saved-foods", json={"food_id": str(food_id)}, headers=headers).json()
    second = client.post("/api/v1/saved-foods", json={"food_id": str(food_id)}, headers=headers).json()
    assert first["id"] == second["id"]

    r = client.get("/api/v1/saved-foods", headers=headers)
    matches = [s for s in r.json() if s["food"]["id"] == str(food_id)]
    assert len(matches) == 1


def test_save_nonexistent_food_returns_404():
    headers = _auth_headers("mb3@example.com")
    r = client.post(
        "/api/v1/saved-foods", json={"food_id": "00000000-0000-0000-0000-000000000000"}, headers=headers
    )
    assert r.status_code == 404


def test_cannot_delete_another_users_saved_food():
    headers_a = _auth_headers("mb4a@example.com")
    headers_b = _auth_headers("mb4b@example.com")
    food_id, _ = _seed_food_with_serving()

    saved = client.post("/api/v1/saved-foods", json={"food_id": str(food_id)}, headers=headers_a).json()
    assert client.delete(f"/api/v1/saved-foods/{saved['id']}", headers=headers_b).status_code == 404


def test_saved_foods_require_auth():
    assert client.get("/api/v1/saved-foods").status_code == 401


def test_create_meal_with_no_items_has_zero_totals():
    headers = _auth_headers("mb5@example.com")
    r = client.post("/api/v1/meals", json={"name": "Lunch"}, headers=headers)
    assert r.status_code == 201
    body = r.json()
    assert body["name"] == "Lunch"
    assert body["items"] == []
    assert body["total_nutrition"]["calories_kcal"] == 0


def test_add_meal_item_computes_scaled_nutrition():
    headers = _auth_headers("mb6@example.com")
    food_id, serving_size_id = _seed_food_with_serving()
    meal = client.post("/api/v1/meals", json={"name": "Dinner"}, headers=headers).json()

    r = client.post(
        f"/api/v1/meals/{meal['id']}/items",
        json={"food_id": str(food_id), "serving_size_id": str(serving_size_id), "quantity": 2},
        headers=headers,
    )
    assert r.status_code == 201
    item = r.json()
    assert item["nutrition"]["calories_kcal"] == 600
    assert item["nutrition"]["protein_g"] == 30
    assert item["nutrition"]["fat_g"] == 15

    r = client.get(f"/api/v1/meals/{meal['id']}", headers=headers)
    body = r.json()
    assert body["total_nutrition"]["calories_kcal"] == 600
    assert len(body["items"]) == 1


def test_add_meal_item_with_mismatched_serving_size_returns_404():
    headers = _auth_headers("mb7@example.com")
    food_id, _ = _seed_food_with_serving(name="Food A")
    _, other_serving_size_id = _seed_food_with_serving(name="Food B")
    meal = client.post("/api/v1/meals", json={"name": "Snack"}, headers=headers).json()

    r = client.post(
        f"/api/v1/meals/{meal['id']}/items",
        json={"food_id": str(food_id), "serving_size_id": str(other_serving_size_id), "quantity": 1},
        headers=headers,
    )
    assert r.status_code == 404


def test_update_meal_item_quantity_rescales_nutrition():
    headers = _auth_headers("mb8@example.com")
    food_id, serving_size_id = _seed_food_with_serving()
    meal = client.post("/api/v1/meals", json={"name": "Dinner"}, headers=headers).json()
    item = client.post(
        f"/api/v1/meals/{meal['id']}/items",
        json={"food_id": str(food_id), "serving_size_id": str(serving_size_id), "quantity": 1},
        headers=headers,
    ).json()
    assert item["nutrition"]["calories_kcal"] == 300

    r = client.patch(
        f"/api/v1/meals/{meal['id']}/items/{item['id']}", json={"quantity": 2}, headers=headers
    )
    assert r.status_code == 200
    assert r.json()["nutrition"]["calories_kcal"] == 600


def test_delete_meal_with_items_still_attached():
    headers = _auth_headers("mb9b@example.com")
    food_id, serving_size_id = _seed_food_with_serving()
    meal = client.post("/api/v1/meals", json={"name": "Dinner"}, headers=headers).json()
    client.post(
        f"/api/v1/meals/{meal['id']}/items",
        json={"food_id": str(food_id), "serving_size_id": str(serving_size_id), "quantity": 1},
        headers=headers,
    )

    r = client.delete(f"/api/v1/meals/{meal['id']}", headers=headers)
    assert r.status_code == 204


def test_delete_meal_item_updates_totals():
    headers = _auth_headers("mb9@example.com")
    food_id, serving_size_id = _seed_food_with_serving()
    meal = client.post("/api/v1/meals", json={"name": "Dinner"}, headers=headers).json()
    item = client.post(
        f"/api/v1/meals/{meal['id']}/items",
        json={"food_id": str(food_id), "serving_size_id": str(serving_size_id), "quantity": 1},
        headers=headers,
    ).json()

    r = client.delete(f"/api/v1/meals/{meal['id']}/items/{item['id']}", headers=headers)
    assert r.status_code == 204

    r = client.get(f"/api/v1/meals/{meal['id']}", headers=headers)
    body = r.json()
    assert body["items"] == []
    assert body["total_nutrition"]["calories_kcal"] == 0


def test_cannot_access_another_users_meal():
    headers_a = _auth_headers("mb10a@example.com")
    headers_b = _auth_headers("mb10b@example.com")
    meal = client.post("/api/v1/meals", json={"name": "Private Meal"}, headers=headers_a).json()

    assert client.get(f"/api/v1/meals/{meal['id']}", headers=headers_b).status_code == 404
    assert client.patch(
        f"/api/v1/meals/{meal['id']}", json={"name": "Hacked"}, headers=headers_b
    ).status_code == 404
    assert client.delete(f"/api/v1/meals/{meal['id']}", headers=headers_b).status_code == 404


def test_cannot_add_item_to_another_users_meal():
    headers_a = _auth_headers("mb11a@example.com")
    headers_b = _auth_headers("mb11b@example.com")
    food_id, serving_size_id = _seed_food_with_serving()
    meal = client.post("/api/v1/meals", json={"name": "Private Meal"}, headers=headers_a).json()

    r = client.post(
        f"/api/v1/meals/{meal['id']}/items",
        json={"food_id": str(food_id), "serving_size_id": str(serving_size_id), "quantity": 1},
        headers=headers_b,
    )
    assert r.status_code == 404


def test_cannot_modify_item_on_another_users_meal():
    headers_a = _auth_headers("mb12a@example.com")
    headers_b = _auth_headers("mb12b@example.com")
    food_id, serving_size_id = _seed_food_with_serving()
    meal = client.post("/api/v1/meals", json={"name": "Private Meal"}, headers=headers_a).json()
    item = client.post(
        f"/api/v1/meals/{meal['id']}/items",
        json={"food_id": str(food_id), "serving_size_id": str(serving_size_id), "quantity": 1},
        headers=headers_a,
    ).json()

    assert client.patch(
        f"/api/v1/meals/{meal['id']}/items/{item['id']}", json={"quantity": 5}, headers=headers_b
    ).status_code == 404
    assert client.delete(
        f"/api/v1/meals/{meal['id']}/items/{item['id']}", headers=headers_b
    ).status_code == 404
