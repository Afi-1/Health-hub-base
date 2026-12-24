"""Send a test email with the current settings.

    cd backend
    .venv\\Scripts\\python.exe -m app.scripts.send_test_email you@gmail.com
"""

import sys

from app.services.email_service import EmailError, active_email_backend, describe_email_setup, send_email


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: python -m app.scripts.send_test_email you@example.com")
        return 2
    to = sys.argv[1]
    print(describe_email_setup())
    if active_email_backend() == "console":
        print("\nNothing will reach an inbox until SMTP_USERNAME and SMTP_PASSWORD are set (see backend/.env).")
    try:
        send_email(
            to,
            "HealthHub test email",
            "<p>It works! HealthHub can send email. &#127881;</p>",
            "It works! HealthHub can send email.",
        )
    except EmailError as exc:
        print(f"\nFAILED: {exc}")
        return 1
    except Exception as exc:  # connection refused, timeout, etc.
        print(f"\nFAILED: {type(exc).__name__}: {exc}")
        return 1
    print(f"\nSent to {to}. Check the inbox (and the Spam folder the first time).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
