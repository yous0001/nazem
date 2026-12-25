# Changelog

All notable changes to Nazem (نظم) will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added — Phase 04 (Daily Timeline — First Usable Nazem MVP)
- Prisma `TimeBlock` model (`TIMED` / `ALL_DAY`) and Neon PostgreSQL migration (`20261225221000_add_time_blocks`) with `CHECK` constraints, composite FK to `tasks(user_id, id)`, and allowed overlaps.
- Backend `SchedulingModule` (`/api/v1/time-blocks`: list with overlap detection, create, optimistic concurrency PATCH returning HTTP `409 TIME_BLOCK_VERSION_CONFLICT`, delete without removing the task) + unit tests (`scheduling.service.spec.ts`).
- Frontend interactive Daily Timeline (`/today` and `/day/:date`): date navigation, all-day strip, hourly grid respecting wake/bedtime preferences, current-time indicator line, side-by-side overlapping blocks with warning badges, `+15m`/`-15m` resizing, inline `ScheduleComposer` (create & schedule or pick existing task), and unscheduled tasks panel + `timeline-utils.spec.ts`.

### Added — Phase 03 (Task Management)
- Prisma models and Neon PostgreSQL migration (`20261225213000_add_task_management`): `spaces`, `projects`, `categories`, `tags`, `tasks`, `task_tags`, `task_checklist_items` with composite ownership foreign keys, PG 15+ column-scoped `ON DELETE SET NULL`, and `tasks_version_positive_check`.
- Backend `OrganizationModule` (`spaces`, `projects`, `categories`, `tags` with automatic default `Personal` space).
- Backend `TasksModule` (CRUD, search/filter, tag assignment, checklist items, optimistic concurrency `version` → HTTP `409 TASK_VERSION_CONFLICT`).
- Unit tests in `tasks.service.spec.ts` (3 suites / 7 tests passing) and refreshed `backend/openapi.json`.
- Frontend `/tasks` and `/inbox` views (TanStack Query, bilingual EN/AR, RTL/LTR, search/status filters, inline task creation, completion toggle, checklist items, conflict refresh handling).

### Added — Phase 02 (Authentication and Preferences)
- Prisma models and initial Neon PostgreSQL migration (`20261225165000_init_auth_and_preferences`): `users`, `sessions`, `user_preferences`.
- Backend `AuthModule` (`POST /api/v1/auth/register`, `login`, `refresh`, `logout`, `GET /me`) with Argon2id hashing, JWT access tokens, SHA-256 hashed rotated refresh tokens, and `HttpOnly` cookie handling.
- Backend `PreferencesModule` (`GET/PATCH /api/v1/preferences`) scoped to authenticated `userId`.
- Frontend logo integration (`nazem-logo.png` in favicon, PWA manifest, sidebar, and auth screens).
- Frontend `/login`, `/register`, `useAuthStore` session bootstrap, and working `/settings` page wired to preferences API.

### Added — Phase 01 (Project Foundation)
- Independent `backend/` (NestJS + Prisma + Swagger + Pino + Vercel config) and `frontend/` (React + Vite + Tailwind CSS + TanStack Query + Zustand + i18next EN/AR) applications.
- Connected Neon PostgreSQL project (`nazem`, `aws-eu-central-1`).
- Root convenience `package.json`, `infrastructure/docker-compose.yml`, and GitHub Actions CI workflows.

### Added — Phase 00 (Requirements and Documentation)
- Root project files: `AGENTS.md`, `README.md`, `CHANGELOG.md`, `.editorconfig`, `.gitignore`, `.prettierrc`.
- Business, architecture, ADR, engineering rules, design, and deployment docs under `docs/`.
