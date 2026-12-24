import uuid

from fastapi.testclient import TestClient

from app.db.session import SessionLocal
from app.main import app
from app.models.food_catalog import Food, FoodNutritionFact
from app.models.user import User

client = TestClient(app)


def _auth_headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}, r.json()["access_token"]


def _make_admin(email, password="abc12345"):
    headers, token = _auth_headers(email, password)
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        user.role = "admin"
        db.commit()
        return headers, token, user.id
    finally:
        db.close()


def _seed_food(name="Jollof Rice"):
    db = SessionLocal()
    try:
        food = Food(name=name)
        db.add(food)
        db.commit()
        return food.id
    finally:
        db.close()


def test_admin_endpoints_require_auth():
    assert client.get("/api/v1/admin/users").status_code == 401


def test_admin_endpoints_reject_non_admin():
    headers, _ = _auth_headers("adm1@example.com")
    assert client.get("/api/v1/admin/users", headers=headers).status_code == 403


def test_admin_can_list_and_get_users():
    admin_headers, _, _ = _make_admin("adm2@example.com")
    target_email = "adm2target@example.com"
    _auth_headers(target_email)

    r = client.get("/api/v1/admin/users", params={"search": "adm2target"}, headers=admin_headers)
    assert r.status_code == 200
    users = r.json()
    assert any(u["email"] == target_email for u in users)

    target_id = next(u["id"] for u in users if u["email"] == target_email)
    r = client.get(f"/api/v1/admin/users/{target_id}", headers=admin_headers)
    assert r.status_code == 200
    assert r.json()["is_active"] is True


def test_admin_get_nonexistent_user_returns_404():
    admin_headers, _, _ = _make_admin("adm3@example.com")
    r = client.get(f"/api/v1/admin/users/{uuid.uuid4()}", headers=admin_headers)
    assert r.status_code == 404


def test_admin_can_promote_and_deactivate_other_user():
    admin_headers, _, _ = _make_admin("adm4@example.com")
    target_email = f"adm4target-{uuid.uuid4().hex[:8]}@example.com"
    target_headers, target_token = _auth_headers(target_email)
    db = SessionLocal()
    try:
        target_id = db.query(User).filter(User.email == target_email).first().id
    finally:
        db.close()

    r = client.patch(f"/api/v1/admin/users/{target_id}", json={"role": "admin"}, headers=admin_headers)
    assert r.status_code == 200
    assert r.json()["role"] == "admin"

    r = client.patch(f"/api/v1/admin/users/{target_id}", json={"is_active": False}, headers=admin_headers)
    assert r.status_code == 200
    assert r.json()["is_active"] is False

    r = client.get(
        "/api/v1/tracking/mood", headers={"Authorization": f"Bearer {target_token}"}
    )
    assert r.status_code == 401

    r = client.post(
        "/api/v1/auth/login", json={"email": target_email, "password": "abc12345"}
    )
    assert r.status_code == 401


def test_admin_cannot_demote_or_deactivate_self():
    admin_headers, _, admin_id = _make_admin("adm5@example.com")

    r = client.patch(f"/api/v1/admin/users/{admin_id}", json={"role": "user"}, headers=admin_headers)
    assert r.status_code == 400

    r = client.patch(f"/api/v1/admin/users/{admin_id}", json={"is_active": False}, headers=admin_headers)
    assert r.status_code == 400


def test_admin_can_create_food_category():
    admin_headers, _, _ = _make_admin("adm6@example.com")
    r = client.post("/api/v1/admin/food-categories", json={"name": f"Grains-{uuid.uuid4().hex[:8]}"}, headers=admin_headers)
    assert r.status_code == 201
    assert "id" in r.json()


def test_non_admin_cannot_create_food_category():
    headers, _ = _auth_headers("adm7@example.com")
    r = client.post("/api/v1/admin/food-categories", json={"name": "Snacks"}, headers=headers)
    assert r.status_code == 403


def test_admin_can_edit_food_and_add_nutrition_facts():
    admin_headers, _, _ = _make_admin("adm8@example.com")
    food_id = _seed_food()

    r = client.patch(
        f"/api/v1/admin/foods/{food_id}",
        json={"name": "Jollof Rice (Corrected)", "calories_kcal": 210, "protein_g": 4.5, "carbs_g": 38, "fat_g": 5},
        headers=admin_headers,
    )
    assert r.status_code == 200
    body = r.json()
    assert body["name"] == "Jollof Rice (Corrected)"
    assert body["nutrition_facts"]["calories_kcal"] == 210
    assert body["nutrition_facts"]["data_source"] == "admin_curated"
    assert body["nutrition_facts"]["is_estimate"] is True


def test_admin_can_update_existing_nutrition_facts():
    admin_headers, _, _ = _make_admin("adm9@example.com")
    db = SessionLocal()
    try:
        food = Food(name="Existing Food")
        db.add(food)
        db.flush()
        db.add(
            FoodNutritionFact(
                food_id=food.id,
                calories_kcal=100,
                protein_g=1,
                carbs_g=1,
                fat_g=1,
                data_source="external_api",
                is_estimate=False,
            )
        )
        db.commit()
        food_id = food.id
    finally:
        db.close()

    r = client.patch(
        f"/api/v1/admin/foods/{food_id}", json={"calories_kcal": 150}, headers=admin_headers
    )
    assert r.status_code == 200
    body = r.json()
    assert body["nutrition_facts"]["calories_kcal"] == 150
    assert body["nutrition_facts"]["data_source"] == "external_api"


def test_deactivated_food_excluded_from_list_but_still_fetchable():
    admin_headers, _, _ = _make_admin("adm10@example.com")
    food_id = _seed_food(name=f"Hidden Food {uuid.uuid4().hex[:8]}")

    client.patch(f"/api/v1/admin/foods/{food_id}", json={"is_active": False}, headers=admin_headers)

    r = client.get("/api/v1/foods", params={"search": "Hidden Food"}, headers=admin_headers)
    assert r.status_code == 200
    assert all(f["id"] != str(food_id) for f in r.json())

    r = client.get(f"/api/v1/foods/{food_id}", headers=admin_headers)
    assert r.status_code == 200


def test_admin_edit_nonexistent_food_returns_404():
    admin_headers, _, _ = _make_admin("adm11@example.com")
    r = client.patch(
        f"/api/v1/admin/foods/{uuid.uuid4()}", json={"name": "Ghost"}, headers=admin_headers
    )
    assert r.status_code == 404


def test_admin_stats_and_food_list_include_inactive():
    headers, _, _ = _make_admin(f"stats-admin-{uuid.uuid4()}@example.com")
    food_id = _seed_food(f"Hidden Food {uuid.uuid4()}")
    r = client.patch(f"/api/v1/admin/foods/{food_id}", json={"is_active": False}, headers=headers)
    assert r.status_code == 200

    r = client.get("/api/v1/admin/foods", params={"search": "Hidden Food"}, headers=headers)
    assert r.status_code == 200
    match = [f for f in r.json() if f["id"] == str(food_id)]
    assert match and match[0]["is_active"] is False

    stats = client.get("/api/v1/admin/stats", headers=headers)
    assert stats.status_code == 200
    body = stats.json()
    assert body["total_users"] >= 1 and body["admins"] >= 1
    assert body["total_foods"] > body["active_foods"] - 1


def test_admin_stats_forbidden_for_regular_user():
    headers, _ = _auth_headers(f"plain-{uuid.uuid4()}@example.com")
    assert client.get("/api/v1/admin/stats", headers=headers).status_code == 403
    assert client.get("/api/v1/admin/foods", headers=headers).status_code == 403
