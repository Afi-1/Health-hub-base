import uuid

from sqlalchemy.orm import Session

from app.models.tracking import SleepLog
from app.core.exceptions import NotFoundError

from app.models.tracking import ExerciseLog
from app.models.tracking import WaterIntakeLog


def create_water_intake_log(db: Session, user_id: uuid.UUID, amount_ml, logged_at) -> WaterIntakeLog:
    log = WaterIntakeLog(user_id=user_id, amount_ml=amount_ml, logged_at=logged_at)
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def list_water_intake_logs(db: Session, user_id: uuid.UUID, limit: int = 50, offset: int = 0):
    return (
        db.query(WaterIntakeLog)
        .filter(WaterIntakeLog.user_id == user_id)
        .order_by(WaterIntakeLog.logged_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_water_intake_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> WaterIntakeLog:
    log = db.query(WaterIntakeLog).filter(WaterIntakeLog.id == log_id, WaterIntakeLog.user_id == user_id).first()
    if not log:
        raise NotFoundError("Water intake log not found")
    return log


def update_water_intake_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID, updates: dict) -> WaterIntakeLog:
    log = get_water_intake_log(db, user_id, log_id)
    for field, value in updates.items():
        if value is not None:
            setattr(log, field, value)
    db.commit()
    db.refresh(log)
    return log


def delete_water_intake_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> None:
    log = get_water_intake_log(db, user_id, log_id)
    db.delete(log)
    db.commit()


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

def create_exercise_log(db: Session, user_id: uuid.UUID, activity_type, duration_minutes, intensity, logged_at) -> ExerciseLog:
    log = ExerciseLog(
        user_id=user_id,
        activity_type=activity_type,
        duration_minutes=duration_minutes,
        intensity=intensity,
        logged_at=logged_at,
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def list_exercise_logs(db: Session, user_id: uuid.UUID, limit: int = 50, offset: int = 0):
    return (
        db.query(ExerciseLog)
        .filter(ExerciseLog.user_id == user_id)
        .order_by(ExerciseLog.logged_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_exercise_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> ExerciseLog:
    log = db.query(ExerciseLog).filter(ExerciseLog.id == log_id, ExerciseLog.user_id == user_id).first()
    if not log:
        raise NotFoundError("Exercise log not found")
    return log


def update_exercise_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID, updates: dict) -> ExerciseLog:
    log = get_exercise_log(db, user_id, log_id)
    for field, value in updates.items():
        if value is not None:
            setattr(log, field, value)
    db.commit()
    db.refresh(log)
    return log


def delete_exercise_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> None:
    log = get_exercise_log(db, user_id, log_id)
    db.delete(log)
    db.commit() 

from app.models.tracking import WeightLog


def create_weight_log(db: Session, user_id: uuid.UUID, weight_kg, logged_at) -> WeightLog:
    log = WeightLog(user_id=user_id, weight_kg=weight_kg, logged_at=logged_at)
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def list_weight_logs(db: Session, user_id: uuid.UUID, limit: int = 50, offset: int = 0):
    return (
        db.query(WeightLog)
        .filter(WeightLog.user_id == user_id)
        .order_by(WeightLog.logged_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_weight_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> WeightLog:
    log = db.query(WeightLog).filter(WeightLog.id == log_id, WeightLog.user_id == user_id).first()
    if not log:
        raise NotFoundError("Weight log not found")
    return log


def update_weight_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID, updates: dict) -> WeightLog:
    log = get_weight_log(db, user_id, log_id)
    for field, value in updates.items():
        if value is not None:
            setattr(log, field, value)
    db.commit()
    db.refresh(log)
    return log


def delete_weight_log(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> None:
    log = get_weight_log(db, user_id, log_id)
    db.delete(log)
    db.commit() 

from app.models.tracking import MoodCheckin


def create_mood_checkin(db: Session, user_id: uuid.UUID, mood_rating, notes, logged_at) -> MoodCheckin:
    log = MoodCheckin(user_id=user_id, mood_rating=mood_rating, notes=notes, logged_at=logged_at)
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def list_mood_checkins(db: Session, user_id: uuid.UUID, limit: int = 50, offset: int = 0):
    return (
        db.query(MoodCheckin)
        .filter(MoodCheckin.user_id == user_id)
        .order_by(MoodCheckin.logged_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_mood_checkin(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> MoodCheckin:
    log = db.query(MoodCheckin).filter(MoodCheckin.id == log_id, MoodCheckin.user_id == user_id).first()
    if not log:
        raise NotFoundError("Mood check-in not found")
    return log


def update_mood_checkin(db: Session, user_id: uuid.UUID, log_id: uuid.UUID, updates: dict) -> MoodCheckin:
    log = get_mood_checkin(db, user_id, log_id)
    for field, value in updates.items():
        if value is not None:
            setattr(log, field, value)
    db.commit()
    db.refresh(log)
    return log


def delete_mood_checkin(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> None:
    log = get_mood_checkin(db, user_id, log_id)
    db.delete(log)
    db.commit()

from app.models.tracking import SymptomJournalEntry


def create_symptom_journal_entry(db: Session, user_id: uuid.UUID, title, description, severity, logged_at) -> SymptomJournalEntry:
    log = SymptomJournalEntry(
        user_id=user_id, title=title, description=description, severity=severity, logged_at=logged_at
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log


def list_symptom_journal_entries(db: Session, user_id: uuid.UUID, limit: int = 50, offset: int = 0):
    return (
        db.query(SymptomJournalEntry)
        .filter(SymptomJournalEntry.user_id == user_id)
        .order_by(SymptomJournalEntry.logged_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_symptom_journal_entry(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> SymptomJournalEntry:
    log = (
        db.query(SymptomJournalEntry)
        .filter(SymptomJournalEntry.id == log_id, SymptomJournalEntry.user_id == user_id)
        .first()
    )
    if not log:
        raise NotFoundError("Symptom journal entry not found")
    return log


def update_symptom_journal_entry(db: Session, user_id: uuid.UUID, log_id: uuid.UUID, updates: dict) -> SymptomJournalEntry:
    log = get_symptom_journal_entry(db, user_id, log_id)
    for field, value in updates.items():
        if value is not None:
            setattr(log, field, value)
    db.commit()
    db.refresh(log)
    return log


def delete_symptom_journal_entry(db: Session, user_id: uuid.UUID, log_id: uuid.UUID) -> None:
    log = get_symptom_journal_entry(db, user_id, log_id)
    db.delete(log)
    db.commit()