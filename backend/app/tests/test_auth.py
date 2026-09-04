import uuid

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_register_and_login():
    email = f"test-{uuid.uuid4()}@example.com"
    r = client.post("/api/v1/auth/register", json={"email": email, "password": "supersecret123"})
    assert r.status_code == 201
    assert r.json()["email"] == email

    r = client.post("/api/v1/auth/login", json={"email": email, "password": "supersecret123"})
    assert r.status_code == 200
    assert "access_token" in r.json()


def test_get_me_returns_current_user():
    email = f"test-{uuid.uuid4()}@example.com"
    client.post("/api/v1/auth/register", json={"email": email, "password": "supersecret123"})
    login_res = client.post("/api/v1/auth/login", json={"email": email, "password": "supersecret123"})
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}

    r = client.get("/api/v1/auth/me", headers=headers)
    assert r.status_code == 200
    assert r.json()["email"] == email

    assert client.get("/api/v1/auth/me").status_code == 401


def test_login_wrong_password_fails():
    email = f"test-{uuid.uuid4()}@example.com"
    r = client.post("/api/v1/auth/login", json={"email": email, "password": "wrong"})
    assert r.status_code == 401


def test_duplicate_registration_fails():
    client.post("/api/v1/auth/register", json={"email": "dup@example.com", "password": "abc12345"})
    r = client.post("/api/v1/auth/register", json={"email": "dup@example.com", "password": "abc12345"})
    assert r.status_code == 400


def test_refresh_and_logout_flow():
    client.post("/api/v1/auth/register", json={"email": "flow@example.com", "password": "abc12345"})
    login_res = client.post("/api/v1/auth/login", json={"email": "flow@example.com", "password": "abc12345"})
    assert "refresh_token" in login_res.cookies

    refresh_res = client.post("/api/v1/auth/refresh")
    assert refresh_res.status_code == 200

    logout_res = client.post("/api/v1/auth/logout")
    assert logout_res.status_code == 204

    refresh_after_logout = client.post("/api/v1/auth/refresh")
    assert refresh_after_logout.status_code == 401