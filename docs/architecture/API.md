# API Architecture & Contract Guide — Nazem (نظم)

## 1. Conventions

- **Style**: Versioned REST API prefixed with `/api/v1`.
- **Format**: JSON request/response bodies.
- **IDs**: UUID strings (validated in DTOs/pipes).
- **Timestamps**: ISO 8601 strings (`timestamptz`).
- **Date-only values**: `YYYY-MM-DD` strings (no unintended timezone conversion).
- **Errors**: Consistent structured error payloads with machine-readable `code` (e.g., `TASK_VERSION_CONFLICT` on HTTP `409`).

## 2. OpenAPI Contract Sharing

OpenAPI is the single authoritative contract between `backend/` and `frontend/`:

1. NestJS DTOs and Swagger decorators generate the OpenAPI document.
2. `frontend/` generates TypeScript types into:
   ```text
   frontend/src/types/generated/api.types.ts
   ```
3. Never edit generated files manually.
4. Never expose Prisma models or import backend internal types into `frontend/`.
5. CI checks for incompatible API contract changes.

## 3. Authentication & Browser Routing

- **Primary Auth**: JWT access token + rotated refresh token backed by `sessions` table in PostgreSQL.
- **OAuth**: Google OAuth with environment-specific callback URLs.
- **Preferred Routing**: Same-origin Vercel rewrite from `/api/v1/*` on the frontend domain to `nazem-backend`, simplifying cookie handling and CSRF posture.
- **Fallback (cross-origin)**: Explicit CORS allowlist with credentials enabled. Never use wildcard CORS with credentials.

## 4. Concurrency & Idempotency

- Mutating concurrently editable resources (`tasks`, `time_blocks`) requires an expected `version`; stale writes return HTTP `409 Conflict`.
- Retry-sensitive endpoints (e.g., focus completion, scheduled jobs, reminder dispatch) must be idempotent, using `idempotency_keys` or natural uniqueness constraints.

## 5. Planned Endpoint Domains

- `/api/v1/health` — Readiness and liveness checks
- `/api/v1/auth` — Register, login, refresh, logout, Google OAuth
- `/api/v1/users/me` & `/api/v1/preferences` — Profile and settings
- `/api/v1/spaces`, `/projects`, `/categories`, `/tags` — Organization
- `/api/v1/tasks` — CRUD, search/filter, checklist items
- `/api/v1/time-blocks` — Timeline scheduling
- `/api/v1/recurrence-rules` & `/templates` — Recurrence and routines
- `/api/v1/focus-sessions` & `/time-entries` — Focus lifecycle and tracked time
- `/api/v1/notifications` & `/reminders` — Alerts and push subscriptions
- `/api/v1/analytics` & `/exports` — Reports and bounded exports
- `/api/v1/jobs/*` — Protected cron/job endpoints (secret/signature verified)
