import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.admin import router as admin_router
from app.api.v1.auth import router as auth_router
from app.api.v1.food_catalog import category_router as food_category_router
from app.api.v1.food_catalog import router as food_catalog_router
from app.api.v1.meal import meal_router, saved_food_router
from app.api.v1.meal_log import router as meal_log_router
from app.api.v1.nutrition_goal import router as nutrition_goal_router
from app.api.v1.profile import router as profile_router
from app.api.v1.quotes import router as quotes_router
from app.api.v1.tracking import (
    exercise_router,
    mood_router,
    sleep_router,
    symptom_router,
    weight_router,
)
from app.api.v1.tracking import router as water_router
from app.core.config import settings
from app.services.email_service import describe_email_setup

API_PREFIX = "/api/v1"


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Say up front where emails go, so "I never got the email" is obvious in the log.
    logging.getLogger("uvicorn.error").info("Email: %s", describe_email_setup())
    yield


app = FastAPI(
    lifespan=lifespan,
    title="HealthHub API",
    version="0.1.0",
    # Hide the interactive docs in production; they are handy locally at /docs.
    docs_url=None if settings.environment == "production" else "/docs",
    redoc_url=None if settings.environment == "production" else "/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ROUTERS = [
    # Auth & account
    auth_router,
    profile_router,
    # Daily tracking
    water_router,
    sleep_router,
    exercise_router,
    weight_router,
    mood_router,
    symptom_router,
    # Nutrition
    food_catalog_router,
    food_category_router,
    saved_food_router,
    meal_router,
    meal_log_router,
    nutrition_goal_router,
    # Content
    quotes_router,
    # Admin
    admin_router,
]

for router in ROUTERS:
    app.include_router(router, prefix=API_PREFIX)


@app.get("/health")
@app.get(f"{API_PREFIX}/health")
def health_check():
    return {"status": "ok"}
