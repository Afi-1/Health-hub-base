"""Point the whole test run at a throwaway database.

Runs before any test module imports the app, so `settings.database_url` (and therefore the
SQLAlchemy engine) only ever sees the test database. Each `pytest` run drops and recreates
that database and migrates it to head, so tests start clean and never touch dev data.

Override with TEST_DATABASE_URL; by default it reuses the dev server from .env with the
database name `healthhub_test` (same Postgres container, separate database).
"""

import os
from pathlib import Path

from dotenv import dotenv_values
from sqlalchemy.engine import make_url

BACKEND_DIR = Path(__file__).resolve().parents[2]


def _resolve_test_db_url() -> str:
    explicit = os.environ.get("TEST_DATABASE_URL")
    if explicit:
        return explicit
    dev_url = os.environ.get("DATABASE_URL") or dotenv_values(BACKEND_DIR / ".env").get("DATABASE_URL")
    if not dev_url:
        raise RuntimeError("Set TEST_DATABASE_URL or DATABASE_URL so tests know which Postgres server to use")
    return make_url(dev_url).set(database="healthhub_test").render_as_string(hide_password=False)


TEST_DB_URL = _resolve_test_db_url()
_dev_url = dotenv_values(BACKEND_DIR / ".env").get("DATABASE_URL")
if _dev_url and make_url(_dev_url).database == make_url(TEST_DB_URL).database:
    raise RuntimeError("Refusing to run tests against the development database")

os.environ["DATABASE_URL"] = TEST_DB_URL
os.environ["ENVIRONMENT"] = "test"
os.environ["EMAIL_BACKEND"] = "console"


def _recreate_database(url: str) -> None:
    import psycopg

    target = make_url(url)
    admin_url = target.set(drivername="postgresql", database="postgres").render_as_string(hide_password=False)
    with psycopg.connect(admin_url, autocommit=True) as conn:
        conn.execute(
            "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = %s AND pid <> pg_backend_pid()",
            (target.database,),
        )
        conn.execute(f'DROP DATABASE IF EXISTS "{target.database}"')
        conn.execute(f'CREATE DATABASE "{target.database}"')


def _migrate_to_head() -> None:
    from alembic import command
    from alembic.config import Config

    cfg = Config(str(BACKEND_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    command.upgrade(cfg, "head")


def pytest_configure(config):
    _recreate_database(TEST_DB_URL)
    _migrate_to_head()
