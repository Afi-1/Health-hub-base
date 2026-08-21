from sqlalchemy.orm import Session

from app.models.user import UserProfile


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