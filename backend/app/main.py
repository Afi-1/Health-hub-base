from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.auth import router as auth_router
from app.api.v1.profile import router as profile_router
from app.api.v1.food_catalog import router as food_catalog_router, category_router as food_category_router
from app.api.v1.meal import saved_food_router, meal_router
from app.api.v1.meal_log import router as meal_log_router
from app.api.v1.nutrition_goal import router as nutrition_goal_router
from app.api.v1.admin import router as admin_router
from app.api.v1.tracking import (
    router as water_router,
    sleep_router,
    exercise_router,
    weight_router,
    mood_router,
    symptom_router,
)
app = FastAPI(title="HealthHub API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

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
app.include_router(symptom_router, prefix="/api/v1")
app.include_router(food_catalog_router, prefix="/api/v1")
app.include_router(food_category_router, prefix="/api/v1")
app.include_router(saved_food_router, prefix="/api/v1")
app.include_router(meal_router, prefix="/api/v1")
app.include_router(meal_log_router, prefix="/api/v1")
app.include_router(nutrition_goal_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1")