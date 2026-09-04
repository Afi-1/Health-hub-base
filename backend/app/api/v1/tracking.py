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

from app.schemas.tracking import ExerciseLogCreate, ExerciseLogRead, ExerciseLogUpdate
from app.services.tracking_service import (
    create_exercise_log,
    delete_exercise_log,
    get_exercise_log,
    list_exercise_logs,
    update_exercise_log,
)

from app.schemas.tracking import WaterIntakeLogCreate, WaterIntakeLogRead, WaterIntakeLogUpdate
from app.services.tracking_service import (
    create_water_intake_log,
    delete_water_intake_log,
    get_water_intake_log,
    list_water_intake_logs,
    update_water_intake_log,
)

router = APIRouter(prefix="/tracking/water", tags=["tracking"])


@router.post("", response_model=WaterIntakeLogRead, status_code=201)
def log_water(
    payload: WaterIntakeLogCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return create_water_intake_log(db, user.id, payload.amount_ml, payload.logged_at)


@router.get("", response_model=list[WaterIntakeLogRead])
def get_water_logs(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_water_intake_logs(db, user.id, limit, offset)


@router.get("/{log_id}", response_model=WaterIntakeLogRead)
def get_single_water_log(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        return get_water_intake_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Water intake log not found")


@router.patch("/{log_id}", response_model=WaterIntakeLogRead)
def edit_water_log(
    log_id: uuid.UUID,
    payload: WaterIntakeLogUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_water_intake_log(db, user.id, log_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Water intake log not found")


@router.delete("/{log_id}", status_code=204)
def remove_water_log(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        delete_water_intake_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Water intake log not found")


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


exercise_router = APIRouter(prefix="/tracking/exercise", tags=["tracking"])


@exercise_router.post("", response_model=ExerciseLogRead, status_code=201)
def log_exercise(
    payload: ExerciseLogCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return create_exercise_log(
        db, user.id, payload.activity_type, payload.duration_minutes, payload.intensity, payload.logged_at
    )


@exercise_router.get("", response_model=list[ExerciseLogRead])
def get_exercise_logs(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_exercise_logs(db, user.id, limit, offset)


@exercise_router.get("/{log_id}", response_model=ExerciseLogRead)
def get_single_exercise_log(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        return get_exercise_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Exercise log not found")


@exercise_router.patch("/{log_id}", response_model=ExerciseLogRead)
def edit_exercise_log(
    log_id: uuid.UUID,
    payload: ExerciseLogUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_exercise_log(db, user.id, log_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Exercise log not found")


@exercise_router.delete("/{log_id}", status_code=204)
def remove_exercise_log(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        delete_exercise_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Exercise log not found") 

from app.schemas.tracking import WeightLogCreate, WeightLogRead, WeightLogUpdate
from app.services.tracking_service import (
    create_weight_log,
    delete_weight_log,
    get_weight_log,
    list_weight_logs,
    update_weight_log,
)

weight_router = APIRouter(prefix="/tracking/weight", tags=["tracking"])


@weight_router.post("", response_model=WeightLogRead, status_code=201)
def log_weight(
    payload: WeightLogCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return create_weight_log(db, user.id, payload.weight_kg, payload.logged_at)


@weight_router.get("", response_model=list[WeightLogRead])
def get_weight_logs(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_weight_logs(db, user.id, limit, offset)


@weight_router.get("/{log_id}", response_model=WeightLogRead)
def get_single_weight_log(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        return get_weight_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Weight log not found")


@weight_router.patch("/{log_id}", response_model=WeightLogRead)
def edit_weight_log(
    log_id: uuid.UUID,
    payload: WeightLogUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_weight_log(db, user.id, log_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Weight log not found")


@weight_router.delete("/{log_id}", status_code=204)
def remove_weight_log(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        delete_weight_log(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Weight log not found")     

from app.schemas.tracking import MoodCheckinCreate, MoodCheckinRead, MoodCheckinUpdate
from app.services.tracking_service import (
    create_mood_checkin,
    delete_mood_checkin,
    get_mood_checkin,
    list_mood_checkins,
    update_mood_checkin,
)

mood_router = APIRouter(prefix="/tracking/mood", tags=["tracking"])


@mood_router.post("", response_model=MoodCheckinRead, status_code=201)
def log_mood(
    payload: MoodCheckinCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return create_mood_checkin(db, user.id, payload.mood_rating, payload.notes, payload.logged_at)


@mood_router.get("", response_model=list[MoodCheckinRead])
def get_mood_checkins(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_mood_checkins(db, user.id, limit, offset)


@mood_router.get("/{log_id}", response_model=MoodCheckinRead)
def get_single_mood_checkin(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        return get_mood_checkin(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Mood check-in not found")


@mood_router.patch("/{log_id}", response_model=MoodCheckinRead)
def edit_mood_checkin(
    log_id: uuid.UUID,
    payload: MoodCheckinUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_mood_checkin(db, user.id, log_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Mood check-in not found")


@mood_router.delete("/{log_id}", status_code=204)
def remove_mood_checkin(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        delete_mood_checkin(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Mood check-in not found")

from app.schemas.tracking import SymptomJournalEntryCreate, SymptomJournalEntryRead, SymptomJournalEntryUpdate
from app.services.tracking_service import (
    create_symptom_journal_entry,
    delete_symptom_journal_entry,
    get_symptom_journal_entry,
    list_symptom_journal_entries,
    update_symptom_journal_entry,
)

symptom_router = APIRouter(prefix="/tracking/symptoms", tags=["tracking"])


@symptom_router.post("", response_model=SymptomJournalEntryRead, status_code=201)
def log_symptom_journal_entry(
    payload: SymptomJournalEntryCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    return create_symptom_journal_entry(
        db, user.id, payload.title, payload.description, payload.severity, payload.logged_at
    )


@symptom_router.get("", response_model=list[SymptomJournalEntryRead])
def get_symptom_journal_entries(
    limit: int = Query(default=50, le=200),
    offset: int = Query(default=0, ge=0),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return list_symptom_journal_entries(db, user.id, limit, offset)


@symptom_router.get("/{log_id}", response_model=SymptomJournalEntryRead)
def get_single_symptom_journal_entry(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        return get_symptom_journal_entry(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Symptom journal entry not found")


@symptom_router.patch("/{log_id}", response_model=SymptomJournalEntryRead)
def edit_symptom_journal_entry(
    log_id: uuid.UUID,
    payload: SymptomJournalEntryUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return update_symptom_journal_entry(db, user.id, log_id, payload.model_dump(exclude_unset=True))
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Symptom journal entry not found")


@symptom_router.delete("/{log_id}", status_code=204)
def remove_symptom_journal_entry(
    log_id: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    try:
        delete_symptom_journal_entry(db, user.id, log_id)
    except NotFoundError:
        raise HTTPException(status_code=404, detail="Symptom journal entry not found")