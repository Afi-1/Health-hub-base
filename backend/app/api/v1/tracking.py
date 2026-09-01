import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.schemas.tracking import SleepLogCreate, SleepLogRead, SleepLogUpdate
from app.services.tracking_service import (
    create_sleep_log,
    delete_sleep_log,
    get_sleep_log,
    list_sleep_logs,
    update_sleep_log,
)
from app.core.exceptions import NotFoundError
from app.db.session import get_db


from app.core.dependencies import get_current_user
from app.models.user import User

router = APIRouter(prefix="/tracking/water", tags=["tracking"])

sleep_router = APIRouter(prefix="/tracking/sleep", tags=["tracking"])

@sleep_router.post("", response_model=SleepLogRead, status_code=201)
def log_sleep(
    payload: SleepLogCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return create_sleep_log(db, user.id, payload.sleep_start, payload.sleep_end, payload.quality_rating)


@sleep_router.get("", response_model=list[SleepLogRead])
def get_sleep_logs(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_sleep_logs(db, user.id, limit, offset)


@sleep_router.get("/{log_id}", response_model=SleepLogRead)
def get_single_sleep_log(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        return get_sleep_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Sleep log not found")


@sleep_router.patch("/{log_id}", response_model=SleepLogRead)
def edit_sleep_log(
    log_id: uuid.UUID,
    payload: SleepLogUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_sleep_log(db, user.id, log_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Sleep log not found")


@sleep_router.delete("/{log_id}", status_code=204)
def remove_sleep_log(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        delete_sleep_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Sleep log not found")