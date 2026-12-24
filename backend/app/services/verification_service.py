import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.models.user import EmailVerificationToken, PasswordResetToken, RefreshToken, User

TOKEN_TTL_HOURS = 24


def _generate_raw_and_hash() -> tuple[str, str]:
    raw = secrets.token_urlsafe(32)
    return raw, hashlib.sha256(raw.encode()).hexdigest()


def create_email_verification_token(db: Session, user: User) -> str:
    raw, token_hash = _generate_raw_and_hash()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=TOKEN_TTL_HOURS)
    db.add(EmailVerificationToken(user_id=user.id, token_hash=token_hash, expires_at=expires_at))
    db.commit()
    return raw


def verify_email(db: Session, raw_token: str) -> bool:
    token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
    token = (
        db.query(EmailVerificationToken)
        .filter(EmailVerificationToken.token_hash == token_hash)
        .first()
    )
    if not token or token.used or token.expires_at < datetime.now(timezone.utc):
        return False
    token.used = True
    user = db.query(User).filter(User.id == token.user_id).first()
    user.is_verified = True
    db.commit()
    return True


def create_password_reset_token(db: Session, user: User) -> str:
    raw, token_hash = _generate_raw_and_hash()
    expires_at = datetime.now(timezone.utc) + timedelta(hours=1)  # shorter TTL — more sensitive
    db.add(PasswordResetToken(user_id=user.id, token_hash=token_hash, expires_at=expires_at))
    db.commit()
    return raw


def reset_password(db: Session, raw_token: str, new_password: str) -> bool:
    from app.core.security import hash_password

    token_hash = hashlib.sha256(raw_token.encode()).hexdigest()
    token = (
        db.query(PasswordResetToken)
        .filter(PasswordResetToken.token_hash == token_hash)
        .first()
    )
    if not token or token.used or token.expires_at < datetime.now(timezone.utc):
        return False
    token.used = True
    user = db.query(User).filter(User.id == token.user_id).first()
    user.password_hash = hash_password(new_password)
    # Sign out every existing session: whoever had the old password loses access.
    db.query(RefreshToken).filter(RefreshToken.user_id == user.id, RefreshToken.revoked.is_(False)).update(
        {RefreshToken.revoked: True}, synchronize_session=False
    )
    db.commit()
    return True