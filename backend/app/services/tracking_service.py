import uuid

from sqlalchemy.orm import Session

from app.models.tracking import SleepLog
from app.core.exceptions import NotFoundError

def create_sleep_log(db: Session, user_id: uuid.UUID, sleep_start, sleep_end, quality_rating) -> SleepLog:
    log = SleepLog(
        user_id=user_id, sleep_start=sleep_start, sleep_end=sleep_end, quality_rating=quality_rating
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def list_sleep_logs(db: Session, user_id: uuid.UUID, limit: int = 50, offset: int = 0):
    return (
        db.query(SleepLog)
        .filter(SleepLog.user_id == user_id)
        .order_by(SleepLog.sleep_start.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_sleep_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> SleepLog:
    log = db.query(SleepLog).filter(SleepLog.id == log_id, SleepLog.user_id == user_id).first()
    if not log:
        raise NotFoundError("Sleep log not found")
    return log


def update_sleep_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID, updates: dict) -> SleepLog:
    log = get_sleep_log(db, user_id, log_id)
    for field, value in updates.items():
        if value is not None:
            setattr(log, field, value)
    db.commit()
    db.refresh(log)
    return log


def delete_sleep_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> None:
    log = get_sleep_log(db, user_id, log_id)
    db.delete(log)
    db.commit()