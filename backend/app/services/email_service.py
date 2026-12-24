"""Outgoing email.

Pick a backend with EMAIL_BACKEND:
  console  print the message to the server log (default, for local dev)
  smtp     any SMTP server: Gmail (app password), Brevo, Mailtrap, SendGrid SMTP...
  resend   Resend's HTTP API (RESEND_API_KEY)

Emails are sent from FastAPI background tasks, so a slow or failing mail server never
blocks or breaks the request that triggered it; failures are logged instead.
"""

import logging
import smtplib
from email.message import EmailMessage
from email.utils import formataddr, parseaddr
from html import escape

import httpx

from app.core.config import settings

logger = logging.getLogger("healthhub.email")


class EmailError(Exception):
    pass


def smtp_is_configured() -> bool:
    return bool(settings.smtp_host and settings.smtp_username and settings.smtp_password)


def active_email_backend() -> str:
    """The backend that will actually be used.

    Outside production, EMAIL_BACKEND=smtp/resend with missing credentials falls back to the
    console (with a warning) instead of silently dropping every email.
    """
    backend = settings.email_backend
    if settings.environment == "production":
        return backend
    if backend == "smtp" and not smtp_is_configured():
        return "console"
    if backend == "resend" and not settings.resend_api_key:
        return "console"
    return backend


def describe_email_setup() -> str:
    backend = active_email_backend()
    if backend == "console":
        if settings.email_backend != "console":
            return (
                f"EMAIL_BACKEND={settings.email_backend} but its credentials are missing in backend/.env - "
                "emails are printed to this terminal instead of being sent."
            )
        return "EMAIL_BACKEND=console - emails are printed to this terminal, not sent. See backend/.env to send real email."
    if backend == "smtp":
        return f"Emails are sent through SMTP {settings.smtp_host}:{settings.smtp_port} as {settings.smtp_username}."
    return "Emails are sent through Resend."


def send_email(to: str, subject: str, html: str, text: str) -> None:
    backend = active_email_backend()
    if backend == "console":
        _send_console(to, subject, text)
    elif backend == "smtp":
        _send_smtp(to, subject, html, text)
    elif backend == "resend":
        _send_resend(to, subject, html, text)
    else:  # pragma: no cover - guarded by the Literal type in settings
        raise EmailError(f"Unknown EMAIL_BACKEND {backend!r}")


def send_email_safely(to: str, subject: str, html: str, text: str) -> None:
    """Background-task entry point: never raises, logs failures."""
    try:
        send_email(to, subject, html, text)
    except Exception:
        logger.exception("Failed to send email %r to %s", subject, to)


def _send_console(to: str, subject: str, text: str) -> None:
    banner = "=" * 64
    message = f"\n{banner}\n[EMAIL] To: {to}\n[EMAIL] Subject: {subject}\n\n{text}\n{banner}"
    logger.warning(message)
    print(message, flush=True)


def _from_header() -> str:
    """Sender for SMTP. Gmail (and most providers) only deliver mail "from" the account you
    log in with, so a placeholder/unrelated EMAIL_FROM address is replaced by SMTP_USERNAME,
    keeping the display name."""
    name, address = parseaddr(settings.email_from)
    username = settings.smtp_username
    if "@" in username and (not address or address.endswith(".local") or ("gmail.com" in settings.smtp_host and address.lower() != username.lower())):
        address = username
    return formataddr((name or "HealthHub", address))


def _send_smtp(to: str, subject: str, html: str, text: str) -> None:
    if not settings.smtp_host:
        raise EmailError("SMTP_HOST is not configured")
    msg = EmailMessage()
    msg["From"] = _from_header()
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(text)
    msg.add_alternative(html, subtype="html")

    if settings.smtp_port == 465:
        server: smtplib.SMTP = smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, timeout=15)
    else:
        server = smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15)
    with server:
        if settings.smtp_use_tls and settings.smtp_port != 465:
            server.starttls()
        if settings.smtp_username:
            # Google shows app passwords as "abcd efgh ijkl mnop"; the spaces are not part of it.
            password = settings.smtp_password.replace(" ", "")
            try:
                server.login(settings.smtp_username, password)
            except smtplib.SMTPAuthenticationError as exc:
                raise EmailError(
                    "SMTP login failed. For Gmail, SMTP_PASSWORD must be a 16-character App Password "
                    "(https://myaccount.google.com/apppasswords), not your normal password, and "
                    "SMTP_USERNAME must be the full Gmail address."
                ) from exc
        server.send_message(msg)


def _send_resend(to: str, subject: str, html: str, text: str) -> None:
    if not settings.resend_api_key:
        raise EmailError("RESEND_API_KEY is not configured")
    response = httpx.post(
        "https://api.resend.com/emails",
        headers={"Authorization": f"Bearer {settings.resend_api_key}"},
        json={"from": settings.email_from, "to": [to], "subject": subject, "html": html, "text": text},
        timeout=15,
    )
    if response.status_code >= 400:
        raise EmailError(f"Resend returned {response.status_code}: {response.text[:200]}")


# ---------------------------------------------------------------------------
# Templates
# ---------------------------------------------------------------------------

def _layout(heading: str, intro: str, button_label: str, link: str, footnote: str) -> str:
    safe_link = escape(link, quote=True)
    return f"""\
<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#F7F9FC;font-family:-apple-system,'Segoe UI',Roboto,sans-serif;color:#172B4D;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F9FC;padding:32px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border-radius:20px;padding:36px 32px;box-shadow:0 10px 28px rgba(23,43,77,0.07);">
          <tr><td>
            <div style="width:44px;height:44px;border-radius:14px;background:#4F7DF3;color:#fff;font-size:22px;line-height:44px;text-align:center;font-weight:700;">&#9829;</div>
            <h1 style="font-size:21px;margin:24px 0 8px;">{escape(heading)}</h1>
            <p style="font-size:14.5px;line-height:1.6;color:#4A5568;margin:0 0 28px;">{escape(intro)}</p>
            <a href="{safe_link}" style="display:inline-block;background:#4F7DF3;color:#fff;text-decoration:none;font-weight:700;font-size:14.5px;padding:14px 26px;border-radius:14px;">{escape(button_label)}</a>
            <p style="font-size:12.5px;line-height:1.6;color:#7A8499;margin:28px 0 0;">{escape(footnote)}</p>
            <p style="font-size:12px;line-height:1.6;color:#7A8499;margin:16px 0 0;word-break:break-all;">Button not working? Paste this link into your browser:<br><a href="{safe_link}" style="color:#4F7DF3;">{safe_link}</a></p>
          </td></tr>
        </table>
        <p style="font-size:12px;color:#7A8499;margin-top:20px;">HealthHub &middot; your daily wellness companion</p>
      </td></tr>
    </table>
  </body>
</html>"""


def _frontend_link(path: str, token: str) -> str:
    return f"{settings.frontend_url.rstrip('/')}{path}?token={token}"


def send_verification_email(to: str, raw_token: str) -> None:
    link = _frontend_link("/verify-email", raw_token)
    subject = "Confirm your HealthHub email"
    text = (
        "Welcome to HealthHub!\n\n"
        f"Confirm your email address by opening this link:\n{link}\n\n"
        "The link expires in 24 hours. If you didn't create an account, you can ignore this email."
    )
    html = _layout(
        "Confirm your email",
        "Welcome to HealthHub! Tap the button below to confirm your email address and finish setting up your account.",
        "Confirm email",
        link,
        "This link expires in 24 hours. If you didn't create an account, you can safely ignore this email.",
    )
    send_email_safely(to, subject, html, text)


def send_password_reset_email(to: str, raw_token: str) -> None:
    link = _frontend_link("/reset-password", raw_token)
    subject = "Reset your HealthHub password"
    text = (
        "We received a request to reset your HealthHub password.\n\n"
        f"Choose a new password here:\n{link}\n\n"
        "The link expires in 1 hour. If you didn't ask for this, you can ignore this email."
    )
    html = _layout(
        "Reset your password",
        "We received a request to reset your HealthHub password. Tap the button below to choose a new one.",
        "Choose a new password",
        link,
        "This link expires in 1 hour. If you didn't request a reset, you can ignore this email; your password won't change.",
    )
    send_email_safely(to, subject, html, text)
