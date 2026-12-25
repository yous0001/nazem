# ADR-002: Single Repository with Independent `frontend/` and `backend/` Apps

- **Status**: Accepted
- **Date**: 2026-12-25

## Context
The project needs simple maintenance for a solo developer / small team without complex monorepo build orchestration, while keeping frontend and backend strictly decoupled and independently deployable.

## Decision
Keep one Git repository with `frontend/` and `backend/` directly at the root. Each app owns its own `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `.env.example`, tests, build, and `vercel.json`.

## Consequences
- Do not use `apps/web` or `apps/api`.
- Do not require Turborepo.
- Root `package.json` may offer convenience scripts only, with no runtime coupling.
- Frontend-only or backend-only changes can build and deploy independently.
