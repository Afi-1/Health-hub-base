# HealthHub

A personal health tracker web app (installable PWA): water, sleep, exercise, weight, mood,
symptom journal, nutrition with USDA food search, goals, insights charts, and an admin panel.

| Layer    | Tech |
|----------|------|
| Frontend | React 19, TypeScript, Vite, Tailwind v4, React Router 7, TanStack Query, Recharts, vite-plugin-pwa |
| Backend  | FastAPI, SQLAlchemy 2, Alembic, Pydantic settings, JWT (access token in memory + httpOnly refresh cookie) |
| Database | PostgreSQL 16 |

## Run locally

Prerequisites: Docker Desktop (for Postgres), Python 3.11+, Node 20+.

```bash
# one-time setup
cp backend/.env.example backend/.env          # then set JWT_SECRET_KEY (and USDA_API_KEY)
cd backend && python -m venv .venv && .venv/Scripts/python -m pip install -e ".[dev]" && cd ..
npm install && npm --prefix frontend install
npm run db:up                                   # start Postgres (docker compose)
cd backend && .venv/Scripts/python -m alembic upgrade head && cd ..

# every day
npm run dev        # Postgres + API (:8000) + web (:5173)
```

Open http://localhost:5173. The Vite dev server proxies `/api` to the API, so cookies are same-origin.

Docker must be running first because Postgres lives in a container; the API can't start without it.

### Other commands

| Command | What it does |
|---------|--------------|
| `npm run test:backend` | Backend tests (uses a separate `healthhub_test` database, recreated each run) |
| `npm run lint` | oxlint + TypeScript check |
| `npm run build` | Production build of the frontend (includes the service worker) |
| `npm run stack` | Whole app in Docker (Postgres + API + nginx) at http://localhost:8080 |

## Configuration

All backend settings are environment variables; see [`backend/.env.example`](backend/.env.example).
With `ENVIRONMENT=production` the API refuses to start if the JWT secret is weak,
`COOKIE_SECURE` is off, or `CORS_ORIGINS` is localhost only.

Emails (verify address, reset password) go to the console by default. Set
`EMAIL_BACKEND=resend` + `RESEND_API_KEY`, or `EMAIL_BACKEND=smtp` + `SMTP_*`, to send real mail.

## Deploy

Recommended free setup: **Neon** (database), **Render** (API), **Vercel** (frontend).
The frontend host proxies `/api/*` to the API, so the browser only talks to one site:
no CORS issues and the refresh cookie stays first-party (`COOKIE_SAMESITE=lax`).

1. **Database (Neon):** create a project and copy the connection string.
2. **API (Render):** New → Blueprint → pick this repo (uses [`render.yaml`](render.yaml)).
   Fill in `DATABASE_URL`, `CORS_ORIGINS` and `FRONTEND_URL` (your Vercel URL), plus the email keys.
   Migrations run automatically on every start.
3. **Frontend (Vercel):** import the repo with root directory `frontend`.
   First replace `YOUR-BACKEND.onrender.com` in [`frontend/vercel.json`](frontend/vercel.json)
   with your Render URL. (Netlify works the same way with [`frontend/netlify.toml`](frontend/netlify.toml).)
4. Create your first admin in the Neon SQL editor: `UPDATE users SET role = 'admin' WHERE email = 'you@example.com';`

Render's free tier sleeps after 15 minutes idle, so the first request afterwards takes about 30 seconds.
