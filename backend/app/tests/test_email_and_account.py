import base64
import uuid

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import email_service

client = TestClient(app)

# 1x1 transparent PNG
PNG_1PX = base64.b64encode(
    bytes.fromhex(
        "89504e470d0a1a0a0000000d4948445200000001000000010806000000"
        "1f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082"
    )
).decode()


@pytest.fixture
def outbox(monkeypatch):
    sent = []
    monkeypatch.setattr(email_service, "send_email", lambda to, subject, html, text: sent.append((to, subject, text)))
    return sent


def _email():
    return f"acct-{uuid.uuid4()}@example.com"


def _headers(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})
    r = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def test_register_sends_verification_email_with_working_link(outbox):
    email = _email()
    r = client.post("/api/v1/auth/register", json={"email": email, "password": "abc12345"})
    assert r.status_code == 201
    assert len(outbox) == 1
    to, subject, text = outbox[0]
    assert to == email and "Confirm" in subject
    token = text.split("/verify-email?token=")[1].split()[0]
    assert client.post("/api/v1/auth/verify-email", json={"token": token}).status_code == 200


def test_password_reset_email_link_resets_password_and_revokes_sessions(outbox):
    email = _email()
    client.post("/api/v1/auth/register", json={"email": email, "password": "oldpassword1"})
    login = client.post("/api/v1/auth/login", json={"email": email, "password": "oldpassword1"})
    old_refresh = login.cookies.get("refresh_token")

    r = client.post("/api/v1/auth/request-password-reset", json={"email": email})
    assert r.status_code == 202
    token = outbox[-1][2].split("/reset-password?token=")[1].split()[0]

    r = client.post("/api/v1/auth/reset-password", json={"token": token, "new_password": "newpassword1"})
    assert r.status_code == 200

    client.cookies.set("refresh_token", old_refresh)
    assert client.post("/api/v1/auth/refresh").status_code == 401
    client.cookies.clear()


def test_password_reset_for_unknown_email_sends_nothing(outbox):
    r = client.post("/api/v1/auth/request-password-reset", json={"email": _email()})
    assert r.status_code == 202
    assert outbox == []


def test_register_rejects_short_password():
    r = client.post("/api/v1/auth/register", json={"email": _email(), "password": "short"})
    assert r.status_code == 422


def test_avatar_upload_and_remove():
    headers = _headers(_email())
    data_url = f"data:image/png;base64,{PNG_1PX}"
    r = client.put("/api/v1/profile/me/avatar", json={"data_url": data_url}, headers=headers)
    assert r.status_code == 200
    assert r.json()["profile_picture_url"] == data_url

    r = client.delete("/api/v1/profile/me/avatar", headers=headers)
    assert r.status_code == 200
    assert r.json()["profile_picture_url"] is None


@pytest.mark.parametrize(
    "data_url",
    [
        "https://example.com/me.png",
        "data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=",
        f"data:image/jpeg;base64,{PNG_1PX}",  # content does not match declared type
        "data:image/png;base64,!!!notbase64",
    ],
)
def test_avatar_rejects_invalid_images(data_url):
    headers = _headers(_email())
    r = client.put("/api/v1/profile/me/avatar", json={"data_url": data_url}, headers=headers)
    assert r.status_code in (400, 422)
