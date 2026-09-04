from datetime import datetime, timezone

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def _auth_headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _symptom_payload(title="Headache", description="Mild throbbing pain", severity=2):
    return {
        "title": title,
        "description": description,
        "severity": severity,
        "logged_at": datetime.now(timezone.utc).isoformat(),
    }


def test_create_and_list_symptom_journal_entry():
    headers = _auth_headers("sj1@example.com")
    r = client.post("/api/v1/tracking/symptoms", json=_symptom_payload(), headers=headers)
    assert r.status_code == 201
    assert r.json()["title"] == "Headache"
    assert r.json()["severity"] == 2

    r = client.get("/api/v1/tracking/symptoms", headers=headers)
    assert r.status_code == 200
    assert len(r.json()) >= 1


def test_symptom_title_required_and_length_enforced():
    headers = _auth_headers("sj2@example.com")

    payload = _symptom_payload()
    payload["title"] = ""
    r = client.post("/api/v1/tracking/symptoms", json=payload, headers=headers)
    assert r.status_code == 422

    payload["title"] = "x" * 201
    r = client.post("/api/v1/tracking/symptoms", json=payload, headers=headers)
    assert r.status_code == 422


def test_symptom_severity_out_of_range_rejected():
    headers = _auth_headers("sj3@example.com")
    r = client.post("/api/v1/tracking/symptoms", json=_symptom_payload(severity=0), headers=headers)
    assert r.status_code == 422
    r = client.post("/api/v1/tracking/symptoms", json=_symptom_payload(severity=6), headers=headers)
    assert r.status_code == 422


def test_symptom_without_description_or_severity_allowed():
    headers = _auth_headers("sj4@example.com")
    payload = {"title": "Fatigue", "logged_at": datetime.now(timezone.utc).isoformat()}
    r = client.post("/api/v1/tracking/symptoms", json=payload, headers=headers)
    assert r.status_code == 201
    assert r.json()["description"] is None
    assert r.json()["severity"] is None


def test_update_and_delete_own_symptom_journal_entry():
    headers = _auth_headers("sj5@example.com")
    created = client.post("/api/v1/tracking/symptoms", json=_symptom_payload(), headers=headers).json()

    r = client.patch(
        f"/api/v1/tracking/symptoms/{created['id']}", json={"severity": 4}, headers=headers
    )
    assert r.status_code == 200
    assert r.json()["severity"] == 4

    r = client.delete(f"/api/v1/tracking/symptoms/{created['id']}", headers=headers)
    assert r.status_code == 204


def test_cannot_access_another_users_symptom_journal_entry():
    headers_a = _auth_headers("sja@example.com")
    headers_b = _auth_headers("sjb@example.com")

    entry = client.post("/api/v1/tracking/symptoms", json=_symptom_payload(), headers=headers_a).json()

    assert client.get(f"/api/v1/tracking/symptoms/{entry['id']}", headers=headers_b).status_code == 404
    assert client.patch(
        f"/api/v1/tracking/symptoms/{entry['id']}", json={"severity": 1}, headers=headers_b
    ).status_code == 404
    assert client.delete(f"/api/v1/tracking/symptoms/{entry['id']}", headers=headers_b).status_code == 404
