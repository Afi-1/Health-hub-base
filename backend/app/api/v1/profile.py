from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import AvatarUpload, ProfileRead, ProfileUpdate
from app.services.profile_service import AvatarError, get_or_create_profile, remove_avatar, set_avatar, update_profile

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("/me", response_model=ProfileRead)
def get_my_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return get_or_create_profile(db, user.id)


@router.patch("/me", response_model=ProfileRead)
def update_my_profile(
    payload: ProfileUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    updates = payload.model_dump(exclude_unset=True)
    return update_profile(db, user.id, updates)


@router.put("/me/avatar", response_model=ProfileRead)
def upload_my_avatar(
    payload: AvatarUpload,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return set_avatar(db, user.id, payload.data_url)
    except AvatarError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/me/avatar", response_model=ProfileRead)
def delete_my_avatar(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return remove_avatar(db, user.id)
