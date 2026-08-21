import uuid

from pydantic import BaseModel, EmailStr, ConfigDict

from datetime import date
from typing import Literal


class ProfileUpdate(BaseModel):
    full_name: str | None = None
    date_of_birth: date | None = None
    height_cm: int | None = None
    activity_level: Literal["sedentary", "light", "moderate", "active", "very_active"] | None = None
    timezone: str | None = None
    preferences: dict | None = None
    wellness_goals: dict | None = None


class ProfileRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    full_name: str | None
    date_of_birth: date | None
    height_cm: int | None
    activity_level: str | None
    timezone: str
    profile_picture_url: str | None
    preferences: dict
    wellness_goals: dict


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: EmailStr
    role: str
    is_verified: bool


class UserRegister(BaseModel):
    email: EmailStr
    password: str