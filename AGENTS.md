# AGENTS.md — AI Coding Agent Instructions for Nazem (نظم)

Before implementing any feature or changing any file in this repository, follow these mandatory instructions derived from [plan.md](./plan.md).

## 1. Project Identity & Approved Architecture

- **English Name**: Nazem
- **Arabic Name**: نظم (never use ناظم)
- **Technical Identifier**: `nazem`
- **Repository Structure**: Single Git repository with two independent apps at the root:
  - `frontend/` — React + Vite + TypeScript (deployed to Vercel)
  - `backend/` — NestJS + TypeScript (deployed to Vercel, serverless-compatible)
- **Database**: PostgreSQL hosted on **Neon**
- **ORM**: **Prisma** (with Prisma Migrate)
- **API**: Versioned REST API (`/api/v1/*`) with OpenAPI-generated TypeScript contracts in `frontend/src/types/generated/api.types.ts`
- **Core Inspiration**: Structured + Linear (bilingual English & Arabic, RTL/LTR)

## 2. Prohibited Changes (Do Not Introduce Without Explicit Approval)

- MongoDB, Mongoose, or MongoDB Atlas
- `apps/api` or `apps/web` directory structures
- Mandatory Turborepo or complex monorepo build orchestration
- Microservices or Kubernetes
- Persistent backend workers or WebSocket servers hosted inside Vercel Functions
- Persistent in-memory business state or local filesystem persistence
- `db push`, `migrate dev`, or `migrate reset` against production
- Exposing Prisma models or internal backend types directly to the frontend
- Wildcard CORS with credentials

## 3. Mandatory Coding & Security Rules

- **Strict TypeScript**: No `any`, use `unknown` and narrow, avoid unsafe casts and `@ts-ignore`, explicit return types on public functions.
- **File Size**: Maximum 300 lines per authored source file; review functions over ~50 lines.
- **Layering (Backend)**: Controllers -> Services -> Repositories -> PrismaService. Controllers never run Prisma queries directly.
- **Isolation**: Every private query must scope by authenticated `userId` (never trust client-supplied `userId`). Use composite foreign keys where appropriate.
- **Concurrency & Idempotency**: Use optimistic concurrency (`version` field, HTTP `409`) and transactions for atomic multi-step changes.
- **Timezones**: Use `timestamptz` for absolute times, `date` for all-day dates, and IANA timezone IDs. Never rely on server local time.
- **Domain Separation**: Keep Tasks, Time Blocks, Time Entries, and Focus Sessions as separate relational models.
- **Auth & Token Storage**: Keep refresh tokens in `HttpOnly; SameSite=Lax` cookies (SHA-256 hashed in PostgreSQL `sessions` with rotation) and short-lived access tokens **in memory only** (never `localStorage`). Enforce RBAC (`USER`/`ADMIN`/`SUPERADMIN`) strictly server-side.
- **Logging Hygiene**: Never log `authorization`, `cookie`, `set-cookie`, or full header dumps. Use `pino-http` with `debug` for `2xx`/`3xx`, `warn` for `4xx`, and `error` for `5xx` (default `LOG_LEVEL=warn`).
- **UI Components**: Reuse base components from `frontend/src/components/ui/` (including custom `TimePicker`, `DurationPicker`, enhanced `Select`) and `frontend/src/components/shared/`; avoid raw native time inputs.
- **Documentation**: Keep `docs/` in sync when architectural, schema, API, or deployment decisions change.

See detailed rules in [docs/rules/](./docs/rules/).

## 4. Verification & Reporting Checklist

Before marking a task complete, verify what applies and report clearly:

1. Business rules, Prisma models, migrations, FK constraints, and user ownership.
2. OpenAPI contract generation and frontend usage.
3. Serverless compatibility (stateless, idempotent, no persistent timers/loops).
4. Unit, integration, and E2E tests as applicable.
5. Formatting, linting, type checking, and production builds.
6. Never claim a command passed unless you actually executed it successfully.

Always report: implemented functionality, changed files, architectural/database/API/security decisions, tests added, commands executed with results, remaining limitations, and next steps.
