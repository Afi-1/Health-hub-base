from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _auth_headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _sleep_payload(quality=4):
    start = datetime.now(timezone.utc) - timedelta(hours=8)
    end = datetime.now(timezone.utc)
    return {"sleep_start": start.isoformat(), "sleep_end": end.isoformat(), "quality_rating": quality}


def test_create_and_list_sleep_log():
    headers = _auth_headers("sleep1@example.com")
    r = client.post("/api/v1/tracking/sleep", json=_sleep_payload(), headers=headers)
    assert r.status_code == 201
    assert r.json()["quality_rating"] == 4

    r = client.get("/api/v1/tracking/sleep", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) >= 1


def test_sleep_end_before_start_rejected():
    headers = _auth_headers("sleep2@example.com")
    start = datetime.now(timezone.utc)
    end = start - timedelta(hours=1)  # end before start
    payload = {"sleep_start": start.isoformat(), "sleep_end": end.isoformat()}
    r = client.post("/api/v1/tracking/sleep", json=payload, headers=headers)
    assert r.status_code == 422


def test_quality_rating_out_of_range_rejected():
    headers = _auth_headers("sleep3@example.com")
    r = client.post("/api/v1/tracking/sleep", json=_sleep_payload(quality=6), headers=headers)
    assert r.status_code == 422


def test_update_and_delete_own_sleep_log():
    headers = _auth_headers("sleep4@example.com")
    created = client.post("/api/v1/tracking/sleep", json=_sleep_payload(), headers=headers).json()

    r = client.patch(f"/api/v1/tracking/sleep/{created['id']}", json={"quality_rating": 2}, headers=headers)
    assert r.status_code == 200
    assert r.json()["quality_rating"] == 2

    r = client.delete(f"/api/v1/tracking/sleep/{created['id']}", headers=headers)
    assert r.status_code == 204


def test_cannot_access_another_users_sleep_log():
    headers_a = _auth_headers("sleepa@example.com")
    headers_b = _auth_headers("sleepb@example.com")

    log = client.post("/api/v1/tracking/sleep", json=_sleep_payload(), headers=headers_a).json()

    assert client.get(f"/api/v1/tracking/sleep/{log['id']}", headers=headers_b).status_code == 404
    assert client.patch(
        f"/api/v1/tracking/sleep/{log['id']}", json={"quality_rating": 1}, headers=headers_b
    ).status_code == 404
    assert client.delete(f"/api/v1/tracking/sleep/{log['id']}", headers=headers_b).status_code == 404