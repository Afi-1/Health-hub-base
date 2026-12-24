from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import LoginRequest, TokenResponse
from app.schemas.user import UserRead, UserRegister
from app.services.auth_service import (
    AuthError,
    authenticate_user,
    issue_tokens,
    refresh_access_token,
    register_user,
    revoke_refresh_token,
)
from app.services.email_service import send_password_reset_email, send_verification_email
from app.services.verification_service import (
    create_email_verification_token,
    create_password_reset_token,
    reset_password,
    verify_email,
)

router = APIRouter(prefix="/auth", tags=["auth"])

REFRESH_COOKIE_NAME = "refresh_token"


def _set_refresh_cookie(response: Response, raw_refresh: str) -> None:
    response.set_cookie(
        REFRESH_COOKIE_NAME,
        raw_refresh,
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        domain=settings.cookie_domain,
        path="/",
    )


def _clear_refresh_cookie(response: Response) -> None:
    response.delete_cookie(
        REFRESH_COOKIE_NAME,
        path="/",
        domain=settings.cookie_domain,
        secure=settings.cookie_secure,
        samesite=settings.cookie_samesite,
        httponly=True,
    )


@router.post("/register", response_model=UserRead, status_code=201)
def register(payload: UserRegister, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    try:
        user = register_user(db, payload.email, payload.password)
    except AuthError as e:
        raise HTTPException(status_code=400, detail=str(e))
    raw_token = create_email_verification_token(db, user)
    background_tasks.add_task(send_verification_email, user.email, raw_token)
    return user


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    try:
        user = authenticate_user(db, payload.email, payload.password)
    except AuthError as e:
        raise HTTPException(status_code=401, detail=str(e))

    access_token, raw_refresh = issue_tokens(db, user)
    _set_refresh_cookie(response, raw_refresh)
    return TokenResponse(access_token=access_token)


@router.post("/refresh", response_model=TokenResponse)
def refresh(request: Request, db: Session = Depends(get_db)):
    raw_refresh = request.cookies.get(REFRESH_COOKIE_NAME)
    if not raw_refresh:
        raise HTTPException(status_code=401, detail="No refresh token provided")
    try:
        access_token = refresh_access_token(db, raw_refresh)
    except AuthError as e:
        raise HTTPException(status_code=401, detail=str(e))
    return TokenResponse(access_token=access_token)


@router.get("/me", response_model=UserRead)
def get_me(user: User = Depends(get_current_user)):
    return user


@router.post("/logout", status_code=204)
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    raw_refresh = request.cookies.get(REFRESH_COOKIE_NAME)
    if raw_refresh:
        revoke_refresh_token(db, raw_refresh)
    _clear_refresh_cookie(response)


class TokenActionRequest(BaseModel):
    token: str


class PasswordResetRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=8, max_length=128)


class EmailRequest(BaseModel):
    email: EmailStr


@router.post("/request-verification", status_code=202)
def request_verification(
    payload: EmailRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == payload.email).first()
    if user and not user.is_verified:
        raw_token = create_email_verification_token(db, user)
        background_tasks.add_task(send_verification_email, user.email, raw_token)
    return {"detail": "If that email exists, a verification link has been sent."}


@router.post("/verify-email", status_code=200)
def verify_email_route(payload: TokenActionRequest, db: Session = Depends(get_db)):
    if not verify_email(db, payload.token):
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    return {"detail": "Email verified"}


@router.post("/request-password-reset", status_code=202)
def request_password_reset(
    payload: EmailRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)
):
    user = db.query(User).filter(User.email == payload.email).first()
    if user and user.is_active:
        raw_token = create_password_reset_token(db, user)
        background_tasks.add_task(send_password_reset_email, user.email, raw_token)
    return {"detail": "If that email exists, a reset link has been sent."}


@router.post("/reset-password", status_code=200)
def reset_password_route(payload: PasswordResetRequest, db: Session = Depends(get_db)):
    if not reset_password(db, payload.token, payload.new_password):
        raise HTTPException(status_code=400, detail="Invalid or expired token")
    return {"detail": "Password reset successful"}
