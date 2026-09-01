from datetime import datetime, timezone

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _auth_headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _exercise_payload(duration=30, intensity="moderate"):
    return {
        "activity_type": "running",
        "duration_minutes": duration,
        "intensity": intensity,
        "logged_at": datetime.now(timezone.utc).isoformat(),
    }


def test_create_and_list_exercise_log():
    headers = _auth_headers("ex1@example.com")
    r = client.post("/api/v1/tracking/exercise", json=_exercise_payload(), headers=headers)
    assert r.status_code == 201
    assert r.json()["activity_type"] == "running"

    r = client.get("/api/v1/tracking/exercise", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) >= 1


def test_zero_duration_rejected():
    headers = _auth_headers("ex2@example.com")
    r = client.post("/api/v1/tracking/exercise", json=_exercise_payload(duration=0), headers=headers)
    assert r.status_code == 422


def test_invalid_intensity_rejected():
    headers = _auth_headers("ex3@example.com")
    r = client.post("/api/v1/tracking/exercise", json=_exercise_payload(intensity="extreme"), headers=headers)
    assert r.status_code == 422


def test_update_and_delete_own_exercise_log():
    headers = _auth_headers("ex4@example.com")
    created = client.post("/api/v1/tracking/exercise", json=_exercise_payload(), headers=headers).json()

    r = client.patch(
        f"/api/v1/tracking/exercise/{created['id']}", json={"duration_minutes": 45}, headers=headers
    )
    assert r.status_code == 200
    assert r.json()["duration_minutes"] == 45

    r = client.delete(f"/api/v1/tracking/exercise/{created['id']}", headers=headers)
    assert r.status_code == 204

def test_cannot_access_another_users_exercise_log():
    headers_a = _auth_headers("exa@example.com")
    headers_b = _auth_headers("exb@example.com")

    log = client.post("/api/v1/tracking/exercise", json=_exercise_payload(), headers=headers_a).json()

    assert client.get(f"/api/v1/tracking/exercise/{log['id']}", headers=headers_b).status_code == 404
    assert client.patch(
        f"/api/v1/tracking/exercise/{log['id']}", json={"duration_minutes": 10}, headers=headers_b
    ).status_code == 404
    assert client.delete(f"/api/v1/tracking/exercise/{log['id']}", headers=headers_b).status_code == 404