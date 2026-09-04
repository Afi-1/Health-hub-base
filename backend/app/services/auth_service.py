from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    hash_password,
    hash_refresh_token,
    verify_password,
)
from app.models.user import RefreshToken, User


class AuthError(Exception):
    pass


def register_user(db: Session, email: str, password: str) -> User:
    if db.query(User).filter(User.email == email).first():
        raise AuthError("Email already registered")
    user = User(email=email, password_hash=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User:
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(password, user.password_hash):
        raise AuthError("Invalid email or password")
    if not user.is_active:
        raise AuthError("Account is deactivated")
    return user


def issue_tokens(db: Session, user: User) -> tuple[str, str]:
    access_token = create_access_token(user.id, user.role)
    raw_refresh, refresh_hash = create_refresh_token()
    expires_at = datetime.now(timezone.utc) + timedelta(
        days=settings.refresh_token_expire_days
    )
    db.add(RefreshToken(user_id=user.id, token_hash=refresh_hash, expires_at=expires_at))
    db.commit()
    return access_token, raw_refresh


def revoke_refresh_token(db: Session, raw_refresh_token: str) -> None:
    token_hash = hash_refresh_token(raw_refresh_token)
    token = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if token:
        token.revoked = True
        db.commit()


def refresh_access_token(db: Session, raw_refresh_token: str) -> str:
    token_hash = hash_refresh_token(raw_refresh_token)
    token = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if not token or token.revoked or token.expires_at < datetime.now(timezone.utc):
        raise AuthError("Invalid or expired refresh token")
    user = db.query(User).filter(User.id == token.user_id).first()
    return create_access_token(user.id, user.role)