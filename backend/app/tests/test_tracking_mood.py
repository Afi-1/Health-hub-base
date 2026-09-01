from datetime import datetime, timezone

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _auth_headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _mood_payload(rating=3, notes="Feeling okay"):
    return {"mood_rating": rating, "notes": notes, "logged_at": datetime.now(timezone.utc).isoformat()}


def test_create_and_list_mood_checkin():
    headers = _auth_headers("m1@example.com")
    r = client.post("/api/v1/tracking/mood", json=_mood_payload(), headers=headers)
    assert r.status_code == 201
    assert r.json()["mood_rating"] == 3

    r = client.get("/api/v1/tracking/mood", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) >= 1


def test_mood_rating_out_of_range_rejected():
    headers = _auth_headers("m2@example.com")
    r = client.post("/api/v1/tracking/mood", json=_mood_payload(rating=0), headers=headers)
    assert r.status_code == 422
    r = client.post("/api/v1/tracking/mood", json=_mood_payload(rating=6), headers=headers)
    assert r.status_code == 422


def test_mood_without_notes_allowed():
    headers = _auth_headers("m3@example.com")
    payload = {"mood_rating": 4, "logged_at": datetime.now(timezone.utc).isoformat()}
    r = client.post("/api/v1/tracking/mood", json=payload, headers=headers)
    assert r.status_code == 201
    assert r.json()["notes"] is None


def test_update_and_delete_own_mood_checkin():
    headers = _auth_headers("m4@example.com")
    created = client.post("/api/v1/tracking/mood", json=_mood_payload(), headers=headers).json()

    r = client.patch(f"/api/v1/tracking/mood/{created['id']}", json={"mood_rating": 5}, headers=headers)
    assert r.status_code == 200
    assert r.json()["mood_rating"] == 5

    r = client.delete(f"/api/v1/tracking/mood/{created['id']}", headers=headers)
    assert r.status_code == 204


def test_cannot_access_another_users_mood_checkin():
    headers_a = _auth_headers("ma@example.com")
    headers_b = _auth_headers("mb@example.com")

    log = client.post("/api/v1/tracking/mood", json=_mood_payload(), headers=headers_a).json()

    assert client.get(f"/api/v1/tracking/mood/{log['id']}", headers=headers_b).status_code == 404
    assert client.patch(
        f"/api/v1/tracking/mood/{log['id']}", json={"mood_rating": 1}, headers=headers_b
    ).status_code == 404
    assert client.delete(f"/api/v1/tracking/mood/{log['id']}", headers=headers_b).status_code == 404