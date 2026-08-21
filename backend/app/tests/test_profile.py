from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _get_token(email="profile@example.com", password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return r.json()["access_token"]


def test_get_profile_creates_default():
    token = _get_token()
    r = client.get("/api/v1/profile/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert r.json()["timezone"] == "UTC"


def test_update_profile_partial():
    token = _get_token("profile2@example.com", "abc12345")
    headers = {"Authorization": f"Bearer {token}"}
    client.patch("/api/v1/profile/me", json={"full_name": "Afi"}, headers=headers)
    r = client.patch("/api/v1/profile/me", json={"height_cm": 165}, headers=headers)
    assert r.status_code == 200
    assert r.json()["full_name"] == "Afi"  # untouched by second PATCH
    assert r.json()["height_cm"] == 165


def test_profile_requires_auth():
    r = client.get("/api/v1/profile/me")
    assert r.status_code in (401, 403)