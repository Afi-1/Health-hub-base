import uuid

from fastapi.testclient import TestClient

from app.api.v1.food_catalog import get_nutrition_provider
from app.db.session import SessionLocal
from app.integrations.nutrition_provider import (
    NutritionDetails,
    NutritionMicronutrient,
    NutritionProvider,
    NutritionSearchResult,
    NutritionServingSize,
    ProviderNotFoundError,
    ProviderRateLimitError,
    ProviderTimeoutError,
)
from app.main import app
from app.models.user import User

client = TestClient(app)


class FakeSuccessProvider(NutritionProvider):
    source_name = "usda"

    def __init__(self):
        self.get_details_calls = 0

    def search(self, query, limit=25):
        return [NutritionSearchResult(external_id="12345", name="Jollof Rice (USDA)")]

    def get_details(self, external_id):
        self.get_details_calls += 1
        return NutritionDetails(
            external_id=external_id,
            name="Brown Rice, cooked",
            calories_kcal=112,
            protein_g=2.6,
            carbs_g=24,
            fat_g=0.9,
            fiber_g=1.8,
            sugar_g=0.2,
            sodium_mg=1,
            micronutrients=[NutritionMicronutrient(name="Iron, Fe", amount=0.4, unit="mg")],
            serving_sizes=[NutritionServingSize(label="1 cup", grams=195)],
        )


class FakeTimeoutProvider(NutritionProvider):
    source_name = "usda"

    def search(self, query, limit=25):
        raise ProviderTimeoutError("timed out")

    def get_details(self, external_id):
        raise ProviderTimeoutError("timed out")


class FakeRateLimitProvider(NutritionProvider):
    source_name = "usda"

    def search(self, query, limit=25):
        raise ProviderRateLimitError("rate limited")

    def get_details(self, external_id):
        raise ProviderRateLimitError("rate limited")


class FakeNotFoundProvider(NutritionProvider):
    source_name = "usda"

    def search(self, query, limit=25):
        return []

    def get_details(self, external_id):
        raise ProviderNotFoundError("not found")


def _override_provider(provider):
    app.dependency_overrides[get_nutrition_provider] = lambda: provider


def _clear_provider_override():
    app.dependency_overrides.pop(get_nutrition_provider, None)


def _auth_headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _make_admin(email, password="abc12345"):
    headers = _auth_headers(email, password)
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        user.role = "admin"
        db.commit()
    finally:
        db.close()
    return headers


def test_external_search_returns_provider_results():
    headers = _auth_headers("nb1@example.com")
    _override_provider(FakeSuccessProvider())
    try:
        r = client.get("/api/v1/foods/external-search", params={"q": "jollof"}, headers=headers)
        assert r.status_code == 200
        assert r.json() == [{"external_id": "12345", "name": "Jollof Rice (USDA)"}]
    finally:
        _clear_provider_override()


def test_external_search_timeout_maps_to_502():
    headers = _auth_headers("nb2@example.com")
    _override_provider(FakeTimeoutProvider())
    try:
        r = client.get("/api/v1/foods/external-search", params={"q": "rice"}, headers=headers)
        assert r.status_code == 502
    finally:
        _clear_provider_override()


def test_external_search_rate_limit_maps_to_502():
    headers = _auth_headers("nb3@example.com")
    _override_provider(FakeRateLimitProvider())
    try:
        r = client.get("/api/v1/foods/external-search", params={"q": "rice"}, headers=headers)
        assert r.status_code == 502
    finally:
        _clear_provider_override()


def test_import_external_food_creates_food_with_nutrition():
    headers = _auth_headers("nb4@example.com")
    provider = FakeSuccessProvider()
    _override_provider(provider)
    try:
        external_id = f"usda-{uuid.uuid4().hex}"
        r = client.post(f"/api/v1/foods/external-import/{external_id}", headers=headers)
        assert r.status_code == 201
        body = r.json()
        assert body["name"] == "Brown Rice, cooked"
        assert body["nutrition_facts"]["data_source"] == "external_api"
        assert body["nutrition_facts"]["is_estimate"] is False
        assert body["nutrition_facts"]["calories_kcal"] == 112
        assert body["micronutrients"][0]["name"] == "Iron, Fe"
        assert body["serving_sizes"][0]["label"] == "1 cup"
        assert provider.get_details_calls == 1
    finally:
        _clear_provider_override()


def test_import_external_food_is_idempotent():
    headers = _auth_headers("nb5@example.com")
    provider = FakeSuccessProvider()
    _override_provider(provider)
    try:
        external_id = f"usda-{uuid.uuid4().hex}"
        first = client.post(f"/api/v1/foods/external-import/{external_id}", headers=headers).json()
        second = client.post(f"/api/v1/foods/external-import/{external_id}", headers=headers).json()
        assert first["id"] == second["id"]
        assert provider.get_details_calls == 1
    finally:
        _clear_provider_override()


def test_import_external_food_not_found_maps_to_404():
    headers = _auth_headers("nb6@example.com")
    _override_provider(FakeNotFoundProvider())
    try:
        r = client.post("/api/v1/foods/external-import/00000", headers=headers)
        assert r.status_code == 404
    finally:
        _clear_provider_override()


def _admin_food_payload():
    return {
        "name": "Jollof Rice",
        "calories_kcal": 210,
        "protein_g": 4.5,
        "carbs_g": 38,
        "fat_g": 5,
        "fiber_g": 1.2,
        "micronutrients": [{"name": "Vitamin C", "amount": 8.5, "unit": "mg"}],
        "allergens": ["fish"],
        "serving_sizes": [{"label": "1 cup", "grams": 158}],
    }


def test_admin_can_create_admin_curated_food():
    headers = _make_admin("nb7@example.com")
    r = client.post("/api/v1/foods/admin", json=_admin_food_payload(), headers=headers)
    assert r.status_code == 201
    body = r.json()
    assert body["name"] == "Jollof Rice"
    assert body["nutrition_facts"]["data_source"] == "admin_curated"
    assert body["nutrition_facts"]["is_estimate"] is True
    assert body["allergens"] == ["fish"]


def test_non_admin_cannot_create_admin_curated_food():
    headers = _auth_headers("nb8@example.com")
    r = client.post("/api/v1/foods/admin", json=_admin_food_payload(), headers=headers)
    assert r.status_code == 403


def test_admin_endpoint_requires_auth():
    r = client.post("/api/v1/foods/admin", json=_admin_food_payload())
    assert r.status_code == 401


def test_usda_parser_prefers_kcal_energy_and_import_adds_100g_serving():
    from app.integrations.usda_provider import USDAProvider

    data = {
        "description": "Plantain, raw",
        "foodNutrients": [
            {"nutrient": {"name": "Energy", "unitName": "kcal"}, "amount": 122},
            {"nutrient": {"name": "Energy", "unitName": "kJ"}, "amount": 511},
            {"nutrient": {"name": "Protein", "unitName": "g"}, "amount": 1.3},
        ],
        "foodPortions": [],
    }
    details = USDAProvider(api_key="x")._parse_details("999", data)
    assert details.calories_kcal == 122
    assert details.serving_sizes == []

    class _Provider:
        source_name = "usda-test"

        def search(self, query, limit=25):
            return []

        def get_details(self, external_id):
            return details

    from app.db.session import SessionLocal
    from app.services.nutrition_import_service import import_external_food

    db = SessionLocal()
    try:
        food = import_external_food(db, _Provider(), f"plantain-{uuid.uuid4()}")
        assert [(s.label, s.grams) for s in food.serving_sizes] == [("100 g", 100)]
    finally:
        db.close()
