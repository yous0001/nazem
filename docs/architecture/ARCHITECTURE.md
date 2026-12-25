# Architecture Overview — Nazem (نظم)

## 1. High-Level Architecture

```text
User Browser / Installed PWA
            │
            ▼  (/api/v1/* via same-origin Vercel rewrite or CORS)
React + Vite Frontend (Vercel: nazem-frontend)
            │
            ▼
NestJS REST API (Vercel: nazem-backend, serverless-compatible)
            │
            ▼
Prisma Client (reused per warm instance, pooled connection)
            │
            ▼
PostgreSQL (Neon)
```

Optional later-phase components (only introduced when required):
- **Scheduled jobs**: Vercel Cron / Upstash QStash calling authenticated NestJS job endpoints backed by `job_outbox`.
- **Rate limiting / Cache**: Upstash Redis or Vercel firewall controls.
- **Real-time sync**: BroadcastChannel (same browser), TanStack Query polling/invalidation, or managed pub/sub (Ably/Pusher) if justified.
- **File storage (future)**: Cloudflare R2.

## 2. Repository Architecture

Single Git repository containing two **independent** applications directly at the root:

- `frontend/` — its own `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `.env.example`, tests, build, and `vercel.json`.
- `backend/` — its own `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `prisma/`, `.env.example`, tests, build, and `vercel.json`.

No `apps/web` or `apps/api` folders, and no Turborepo required. Neither app may import implementation files from the other.

## 3. Backend Modular Monolith

Request flow:

```text
HTTP Request → Guards (Auth/Authz) → Validation Pipe → Controller → Service → Repository → PrismaService → PostgreSQL (Neon)
```

Planned modules under `backend/src/modules/`:
`auth`, `users`, `sessions`, `preferences`, `spaces`, `projects`, `categories`, `tags`, `tasks`, `scheduling`, `recurrence`, `templates`, `focus`, `time-tracking`, `notifications`, `analytics`, `integrations`, `exports`, `jobs`, `health`.

Shared bootstrap (`backend/src/bootstrap.ts`) configures validation pipes, exception filters, CORS, logging (Pino), and Swagger identically for local dev and Vercel serverless execution.

## 4. Serverless Execution Model

- Fully stateless request handling; PostgreSQL holds all authoritative state.
- Reuse initialized NestJS app and Prisma Client across warm invocations.
- No in-memory rate limits in production, no persistent timers, no infinite loops, no local filesystem persistence.
- Focus timer uses authoritative timestamps (`focus_session_intervals`), computed client-side.
- Asynchronous work uses transactional `job_outbox` + bounded, idempotent, concurrency-safe processing (`FOR UPDATE SKIP LOCKED`).

## 5. Cross-Cutting Concerns

- **Observability**: Pino structured logging, Sentry error monitoring, `/health` endpoints.
- **Validation**: Zod on frontend forms/env, `class-validator` on backend DTOs + startup env validation.
- **Localization**: i18next (`en` LTR, `ar` RTL).
- **Concurrency**: Optimistic locking via integer `version` fields and HTTP `409` responses.
