from fastapi.testclient import TestClient
from app.main import app
from app.db.session import SessionLocal
from app.services.verification_service import create_email_verification_token, create_password_reset_token
from app.models.user import User

client = TestClient(app)


def _register(email, password="abc12345"):
    client.post("/api/v1/auth/register", json={"email": email, "password": password})


def test_email_verification_flow():
    email = "verify@example.com"
    _register(email)
    db = SessionLocal()
    user = db.query(User).filter(User.email == email).first()
    raw_token = create_email_verification_token(db, user)
    db.close()

    r = client.post("/api/v1/auth/verify-email", json={"token": raw_token})
    assert r.status_code == 200

    # reusing the token should fail — single use
    r2 = client.post("/api/v1/auth/verify-email", json={"token": raw_token})
    assert r2.status_code == 400


def test_password_reset_flow():
    email = "resetme@example.com"
    _register(email, "oldpassword1")
    db = SessionLocal()
    user = db.query(User).filter(User.email == email).first()
    raw_token = create_password_reset_token(db, user)
    db.close()

    r = client.post(
        "/api/v1/auth/reset-password",
        json={"token": raw_token, "new_password": "newpassword1"},
    )
    assert r.status_code == 200

    login = client.post("/api/v1/auth/login", json={"email": email, "password": "newpassword1"})
    assert login.status_code == 200