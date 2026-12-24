"""Health quote of the day.

Source: ZenQuotes (https://zenquotes.io, free, no key; attribution required). We pull a
batch of quotes, keep the ones about health, body, mind, rest, food or habits, and pick one
per calendar day. If ZenQuotes is unreachable or nothing health-related comes back, a
curated list of health quotes is used, so the card is never empty.

The pick is cached in memory for the day, so we call ZenQuotes at most a few times a day
(their free tier allows 5 requests per 30 seconds).
"""

import hashlib
import logging
import re
import threading
import time
from dataclasses import asdict, dataclass
from datetime import date

import httpx

logger = logging.getLogger("healthhub.quotes")

ZENQUOTES_URL = "https://zenquotes.io/api/quotes"
ZENQUOTES_ATTRIBUTION = "https://zenquotes.io/"
RETRY_AFTER_FAILURE_SECONDS = 30 * 60

# Words that make a quote genuinely about wellbeing (generic ones like "rest", "walk" or
# "heart" are left out: they mostly appear in unrelated metaphors).
HEALTH_WORDS = re.compile(
    r"\b(health|healthy|heal|healing|body|bodies|mind|minds|mental|exercise|fitness|strength|"
    r"sleep|food|eat|eating|diet|breath|breathe|breathing|energy|habit|habits|wellness|"
    r"wellbeing|medicine|calm|nourish|self-care|stress|illness|sickness|physical)\b",
    re.IGNORECASE,
)
MAX_QUOTE_LENGTH = 220


@dataclass(frozen=True)
class Quote:
    text: str
    author: str
    source: str  # "zenquotes" or "healthhub"
    source_url: str | None = None

    def to_dict(self) -> dict:
        return asdict(self)


CURATED_QUOTES: list[tuple[str, str]] = [
    ("Take care of your body. It's the only place you have to live.", "Jim Rohn"),
    ("It is health that is real wealth and not pieces of gold and silver.", "Mahatma Gandhi"),
    ("The greatest wealth is health.", "Virgil"),
    ("The first wealth is health.", "Ralph Waldo Emerson"),
    ("Walking is man's best medicine.", "Hippocrates"),
    ("A good laugh and a long sleep are the best cures in the doctor's book.", "Irish proverb"),
    ("Health is a state of complete harmony of the body, mind and spirit.", "B.K.S. Iyengar"),
    ("Those who think they have no time for bodily exercise will sooner or later have to find time for illness.", "Edward Stanley"),
    ("The groundwork for all happiness is good health.", "Leigh Hunt"),
    ("Health is not valued till sickness comes.", "Thomas Fuller"),
    ("He who has health has hope; and he who has hope has everything.", "Arabian proverb"),
    ("Water is the driving force of all nature.", "Leonardo da Vinci"),
    ("Rest when you're weary. Refresh and renew yourself, your body, your mind, your spirit. Then get back to work.", "Ralph Marston"),
    ("Self-care is not selfish. You cannot serve from an empty vessel.", "Eleanor Brown"),
    ("Almost everything will work again if you unplug it for a few minutes, including you.", "Anne Lamott"),
    ("Motivation is what gets you started. Habit is what keeps you going.", "Jim Ryun"),
    ("Exercise should be regarded as tribute to the heart.", "Gene Tunney"),
    ("Your body hears everything your mind says.", "Naomi Judd"),
    ("Small daily improvements over time lead to stunning results.", "Robin Sharma"),
    ("It's not about perfect. It's about effort.", "Jillian Michaels"),
    ("Mental health is not a destination, but a process. It's about how you drive, not where you're going.", "Noam Shpancer"),
    ("Physical fitness is not only one of the most important keys to a healthy body, it is the basis of dynamic and creative intellectual activity.", "John F. Kennedy"),
    ("You don't have to be great to start, but you have to start to be great.", "Zig Ziglar"),
    ("Health is a relationship between you and your body.", "Terri Guillemets"),
]

_lock = threading.Lock()
_cache: dict[str, Quote] = {}
_last_failure: float = 0.0


def _day_index(day: date, modulo: int, salt: str = "") -> int:
    digest = hashlib.sha256(f"{day.isoformat()}{salt}".encode()).digest()
    return int.from_bytes(digest[:4], "big") % modulo


def curated_quote(day: date) -> Quote:
    text, author = CURATED_QUOTES[_day_index(day, len(CURATED_QUOTES))]
    return Quote(text=text, author=author, source="healthhub")


def is_health_quote(text: str) -> bool:
    return len(text) <= MAX_QUOTE_LENGTH and bool(HEALTH_WORDS.search(text))


def fetch_external_quotes() -> list[dict]:
    """Raw ZenQuotes batch: [{"q": text, "a": author}, ...]. Raises on network/HTTP errors."""
    response = httpx.get(ZENQUOTES_URL, timeout=5)
    response.raise_for_status()
    data = response.json()
    if not isinstance(data, list):
        raise ValueError("Unexpected ZenQuotes response")
    return data


def _pick_external(day: date) -> Quote | None:
    raw = fetch_external_quotes()
    candidates = [
        (str(item.get("q", "")).strip(), str(item.get("a", "")).strip())
        for item in raw
        if isinstance(item, dict)
    ]
    # ZenQuotes signals rate limiting with a fake "quote" from author "zenquotes.io".
    health = [(q, a) for q, a in candidates if q and a and a.lower() != "zenquotes.io" and is_health_quote(q)]
    if not health:
        return None
    text, author = health[_day_index(day, len(health), salt="zen")]
    return Quote(text=text, author=author, source="zenquotes", source_url=ZENQUOTES_ATTRIBUTION)


def quote_of_the_day(day: date | None = None) -> Quote:
    global _last_failure
    day = day or date.today()
    key = day.isoformat()
    with _lock:
        if key in _cache:
            return _cache[key]
        if time.monotonic() - _last_failure < RETRY_AFTER_FAILURE_SECONDS and _last_failure:
            return curated_quote(day)
        try:
            quote = _pick_external(day)
        except Exception as exc:  # network down, rate limited, bad JSON...
            logger.warning("Quote of the day: ZenQuotes unavailable (%s); using curated quote", exc)
            _last_failure = time.monotonic()
            return curated_quote(day)
        quote = quote or curated_quote(day)
        _cache.clear()  # keep only today
        _cache[key] = quote
        return quote


def reset_cache() -> None:
    """For tests."""
    global _last_failure
    with _lock:
        _cache.clear()
        _last_failure = 0.0
