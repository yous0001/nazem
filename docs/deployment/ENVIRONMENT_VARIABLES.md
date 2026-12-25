# Environment Variables — Nazem (نظم)

Maintain separate `.env.example` files in `backend/` and `frontend/`. Never commit actual `.env` files. Validate required variables at startup.

## 1. Backend (`backend/.env`)

```env
NODE_ENV=development
PORT=4000

DATABASE_URL=
DATABASE_URL_UNPOOLED=

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=

WEB_APP_URL=http://localhost:5173
API_BASE_URL=http://localhost:4000

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

EMAIL_PROVIDER_API_KEY=

CRON_SECRET=

UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

QSTASH_TOKEN=
QSTASH_CURRENT_SIGNING_KEY=
QSTASH_NEXT_SIGNING_KEY=

VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=

SENTRY_DSN=
```

Optional provider variables are only required once their corresponding feature is enabled.

## 2. Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=/api/v1
VITE_APP_NAME=Nazem
VITE_APP_ENV=development
VITE_SENTRY_DSN=
```

> **Security**: Every `VITE_*` variable is publicly bundled into browser code. Never place database credentials, JWT secrets, private VAPID keys, or provider API secrets in frontend environment variables.
