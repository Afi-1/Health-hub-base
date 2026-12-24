from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

WEAK_SECRET_PREFIXES = ("changeme", "secret", "dev")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # --- Runtime ---
    environment: Literal["development", "test", "production"] = "development"

    # --- Database ---
    database_url: str

    # --- Auth ---
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7

    # Refresh-token cookie. Keep `lax` when the frontend and API share an origin
    # (Vite proxy in dev, a rewrite on Vercel/Netlify in prod). Use `none` only if the
    # API lives on a different site, which also requires COOKIE_SECURE=true.
    cookie_secure: bool = False
    cookie_samesite: Literal["lax", "strict", "none"] = "lax"
    cookie_domain: str | None = None

    # --- CORS / URLs ---
    # Comma-separated list, e.g. "http://localhost:5173,https://healthhub.vercel.app"
    cors_origins: str = "http://localhost:5173"
    # Where the React app is served; used to build links in emails.
    frontend_url: str = "http://localhost:5173"

    # --- Email ---
    # console: print emails to the backend log (dev). smtp: any SMTP server (Gmail, Mailtrap,
    # Brevo...). resend: Resend's HTTP API.
    email_backend: Literal["console", "smtp", "resend"] = "console"
    email_from: str = "HealthHub <no-reply@healthhub.local>"
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_username: str = ""
    smtp_password: str = ""
    smtp_use_tls: bool = True
    resend_api_key: str = ""

    # --- Integrations ---
    usda_api_key: str = ""

    @field_validator("database_url")
    @classmethod
    def _normalize_db_url(cls, v: str) -> str:
        # Hosted Postgres providers (Render, Neon, Supabase, Heroku) hand out
        # postgres:// or postgresql:// URLs; SQLAlchemy needs the psycopg driver named.
        if v.startswith("postgres://"):
            v = "postgresql://" + v[len("postgres://"):]
        if v.startswith("postgresql://"):
            v = "postgresql+psycopg://" + v[len("postgresql://"):]
        return v

    @model_validator(mode="after")
    def _check_production_safety(self) -> "Settings":
        if self.environment != "production":
            return self
        problems = []
        key = self.jwt_secret_key
        if len(key) < 32 or key.lower().startswith(WEAK_SECRET_PREFIXES):
            problems.append("JWT_SECRET_KEY must be a random string of at least 32 characters")
        if not self.cookie_secure:
            problems.append("COOKIE_SECURE must be true in production (HTTPS only)")
        if self.cookie_samesite == "none" and not self.cookie_secure:
            problems.append("COOKIE_SAMESITE=none requires COOKIE_SECURE=true")
        if any(o.startswith("http://localhost") for o in self.cors_origin_list) and len(self.cors_origin_list) == 1:
            problems.append("CORS_ORIGINS still only allows localhost")
        if problems:
            raise ValueError("Unsafe production settings: " + "; ".join(problems))
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_origins.split(",") if o.strip()]


settings = Settings()
