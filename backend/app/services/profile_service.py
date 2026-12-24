import base64
import binascii
import re

from sqlalchemy.orm import Session

from app.models.user import UserProfile

MAX_AVATAR_BYTES = 300_000
_DATA_URL_RE = re.compile(r"^data:(image/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$")
_MAGIC = {
    "image/png": (b"\x89PNG\r\n\x1a\n",),
    "image/jpeg": (b"\xff\xd8\xff",),
    "image/webp": (b"RIFF",),
}


class AvatarError(Exception):
    pass


def get_or_create_profile(db: Session, user_id) -> UserProfile:
    profile = db.query(UserProfile).filter(UserProfile.user_id == user_id).first()
    if not profile:
        profile = UserProfile(user_id=user_id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile


def update_profile(db: Session, user_id, updates: dict) -> UserProfile:
    profile = get_or_create_profile(db, user_id)
    for field, value in updates.items():
        if value is not None:
            setattr(profile, field, value)
    db.commit()
    db.refresh(profile)
    return profile


def validate_avatar_data_url(data_url: str) -> str:
    match = _DATA_URL_RE.match(data_url.strip())
    if not match:
        raise AvatarError("Profile photo must be a PNG, JPEG or WebP image")
    mime, payload = match.groups()
    try:
        raw = base64.b64decode(payload, validate=True)
    except (binascii.Error, ValueError):
        raise AvatarError("Profile photo data is corrupted")
    if len(raw) > MAX_AVATAR_BYTES:
        raise AvatarError("Profile photo is too large (max 300 KB after resizing)")
    if not raw.startswith(_MAGIC[mime]) or (mime == "image/webp" and raw[8:12] != b"WEBP"):
        raise AvatarError("File content does not match its image type")
    return f"data:{mime};base64,{payload}"


def set_avatar(db: Session, user_id, data_url: str) -> UserProfile:
    profile = get_or_create_profile(db, user_id)
    profile.profile_picture_url = validate_avatar_data_url(data_url)
    db.commit()
    db.refresh(profile)
    return profile


def remove_avatar(db: Session, user_id) -> UserProfile:
    profile = get_or_create_profile(db, user_id)
    profile.profile_picture_url = None
    db.commit()
    db.refresh(profile)
    return profile
