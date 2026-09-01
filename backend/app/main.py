from fastapi import FastAPI

from app.api.v1.auth import router as auth_router
from app.api.v1.profile import router as profile_router
from app.api.v1.tracking import (
    router as water_router,
    sleep_router,
    exercise_router,
    weight_router,
    mood_router,
)
app = FastAPI(title="HealthHub API", version="0.1.0")

app.include_router(water_router, prefix="/api/v1")
app.include_router(sleep_router, prefix="/api/v1")


app.include_router(auth_router, prefix="/api/v1")
app.include_router(profile_router, prefix="/api/v1")


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(water_router, prefix="/api/v1")
app.include_router(sleep_router, prefix="/api/v1")
app.include_router(exercise_router, prefix="/api/v1")


app.include_router(water_router, prefix="/api/v1")
app.include_router(sleep_router, prefix="/api/v1")
app.include_router(exercise_router, prefix="/api/v1")
app.include_router(weight_router, prefix="/api/v1")

app.include_router(water_router, prefix="/api/v1")
app.include_router(sleep_router, prefix="/api/v1")
app.include_router(exercise_router, prefix="/api/v1")
app.include_router(weight_router, prefix="/api/v1")
app.include_router(mood_router, prefix="/api/v1")