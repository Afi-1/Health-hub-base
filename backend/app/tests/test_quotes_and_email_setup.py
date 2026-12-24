from datetime import date

import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app
from app.services import email_service, quote_service

client = TestClient(app)


@pytest.fixture(autouse=True)
def _fresh_quote_cache():
    quote_service.reset_cache()
    yield
    quote_service.reset_cache()


def test_quote_prefers_health_related_external_quote(monkeypatch):
    monkeypatch.setattr(
        quote_service,
        "fetch_external_quotes",
        lambda: [
            {"q": "Fortune favours the bold.", "a": "Virgil"},
            {"q": "A calm mind brings inner strength and self-confidence.", "a": "Dalai Lama"},
        ],
    )
    response = client.get("/api/v1/quotes/today")
    assert response.status_code == 200
    body = response.json()
    assert body == {
        "text": "A calm mind brings inner strength and self-confidence.",
        "author": "Dalai Lama",
        "source": "zenquotes",
        "source_url": "https://zenquotes.io/",
    }


def test_quote_falls_back_to_curated_when_api_down(monkeypatch):
    def boom():
        raise RuntimeError("network down")

    monkeypatch.setattr(quote_service, "fetch_external_quotes", boom)
    body = client.get("/api/v1/quotes/today").json()
    assert body["source"] == "healthhub"
    assert (body["text"], body["author"]) in quote_service.CURATED_QUOTES


def test_quote_falls_back_when_nothing_health_related_or_rate_limited(monkeypatch):
    monkeypatch.setattr(
        quote_service,
        "fetch_external_quotes",
        lambda: [
            {"q": "Fortune favours the bold.", "a": "Virgil"},
            {"q": "Too many requests. Obtain an auth key for unlimited access.", "a": "zenquotes.io"},
        ],
    )
    assert quote_service.quote_of_the_day(date(2026, 1, 1)).source == "healthhub"


def test_quote_is_cached_for_the_day(monkeypatch):
    calls = []

    def fetch():
        calls.append(1)
        return [{"q": "Sleep is part of the training.", "a": "Someone"}]

    monkeypatch.setattr(quote_service, "fetch_external_quotes", fetch)
    first = quote_service.quote_of_the_day(date(2026, 1, 2))
    second = quote_service.quote_of_the_day(date(2026, 1, 2))
    assert first == second
    assert len(calls) == 1


def test_curated_quote_is_stable_per_day():
    assert quote_service.curated_quote(date(2026, 3, 3)) == quote_service.curated_quote(date(2026, 3, 3))


def test_smtp_without_credentials_falls_back_to_console(monkeypatch):
    monkeypatch.setattr(settings, "email_backend", "smtp")
    monkeypatch.setattr(settings, "smtp_host", "smtp.gmail.com")
    monkeypatch.setattr(settings, "smtp_username", "")
    monkeypatch.setattr(settings, "smtp_password", "")
    assert email_service.active_email_backend() == "console"
    assert "credentials are missing" in email_service.describe_email_setup()


def test_gmail_sender_uses_login_address(monkeypatch):
    monkeypatch.setattr(settings, "smtp_host", "smtp.gmail.com")
    monkeypatch.setattr(settings, "smtp_username", "someone@gmail.com")
    monkeypatch.setattr(settings, "email_from", "HealthHub <no-reply@healthhub.local>")
    assert email_service._from_header() == "HealthHub <someone@gmail.com>"
