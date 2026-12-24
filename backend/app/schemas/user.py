import uuid

from pydantic import BaseModel, EmailStr, ConfigDict, Field

from datetime import date
from typing import Literal


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, max_length=120)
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
    password: str = Field(min_length=8, max_length=128)


class AvatarUpload(BaseModel):
    # A small, client-side-resized image encoded as a data URL
    # (e.g. "data:image/jpeg;base64,..."). Kept in the profile row so the app needs no
    # separate file storage; ~400 KB is far more than a 256x256 JPEG needs.
    data_url: str = Field(max_length=400_000)
