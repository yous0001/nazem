# ADR-003: Deploy Both Applications Independently to Vercel

- **Status**: Accepted
- **Date**: 2026-12-25

## Context
Nazem aims to start on low-cost managed infrastructure with minimal DevOps overhead, supporting preview deployments per branch and separate frontend/backend lifecycles.

## Decision
Create two independent Vercel projects connected to the same repository:
- `nazem-frontend` (root: `frontend/`, Vite static output `dist`)
- `nazem-backend` (root: `backend/`, NestJS serverless-compatible runtime)

## Consequences
- Backend must be stateless, avoid in-memory persistence, and reuse initialized instances and Prisma Client across warm invocations.
- Exact NestJS + Vercel integration and hosting plan limits (e.g. cron frequency) must be validated during Phase 01 and Phase 07.
- Prefer same-origin `/api/v1/*` rewrites from frontend to backend for clean cookie handling.
