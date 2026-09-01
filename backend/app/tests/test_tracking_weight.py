from datetime import datetime, timezone

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _auth_headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _weight_payload(weight=70.5):
    return {"weight_kg": weight, "logged_at": datetime.now(timezone.utc).isoformat()}


def test_create_and_list_weight_log():
    headers = _auth_headers("w1@example.com")
    r = client.post("/api/v1/tracking/weight", json=_weight_payload(), headers=headers)
    assert r.status_code == 201
    assert r.json()["weight_kg"] == 70.5

    r = client.get("/api/v1/tracking/weight", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) >= 1


def test_zero_or_negative_weight_rejected():
    headers = _auth_headers("w2@example.com")
    r = client.post("/api/v1/tracking/weight", json=_weight_payload(weight=0), headers=headers)
    assert r.status_code == 422
    r = client.post("/api/v1/tracking/weight", json=_weight_payload(weight=-10), headers=headers)
    assert r.status_code == 422


def test_unreasonably_high_weight_rejected():
    headers = _auth_headers("w3@example.com")
    r = client.post("/api/v1/tracking/weight", json=_weight_payload(weight=9999), headers=headers)
    assert r.status_code == 422


def test_update_and_delete_own_weight_log():
    headers = _auth_headers("w4@example.com")
    created = client.post("/api/v1/tracking/weight", json=_weight_payload(), headers=headers).json()

    r = client.patch(f"/api/v1/tracking/weight/{created['id']}", json={"weight_kg": 68.2}, headers=headers)
    assert r.status_code == 200
    assert r.json()["weight_kg"] == 68.2

    r = client.delete(f"/api/v1/tracking/weight/{created['id']}", headers=headers)
    assert r.status_code == 204


def test_cannot_access_another_users_weight_log():
    headers_a = _auth_headers("wa@example.com")
    headers_b = _auth_headers("wb@example.com")

    log = client.post("/api/v1/tracking/weight", json=_weight_payload(), headers=headers_a).json()

    assert client.get(f"/api/v1/tracking/weight/{log['id']}", headers=headers_b).status_code == 404
    assert client.patch(
        f"/api/v1/tracking/weight/{log['id']}", json={"weight_kg": 1}, headers=headers_b
    ).status_code == 404
    assert client.delete(f"/api/v1/tracking/weight/{log['id']}", headers=headers_b).status_code == 404