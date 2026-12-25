# Deployment Strategy — Nazem (نظم)

## 1. Environments & Branch Mapping

| Branch | Environment | Database |
|---|---|---|
| Local | Local development | Neon dev branch or local PostgreSQL (Docker) |
| `feature/*` | Vercel Preview | Isolated Neon branch (never production) |
| `develop` | Staging | Isolated Neon staging branch/project |
| `main` | Production | Dedicated protected Neon production database |

## 2. Database Migration & Release Workflow

1. Open PR; CI runs backend tests, frontend tests, Prisma schema validation, migration check against isolated DB, and builds.
2. Approve and merge PR.
3. Apply approved migrations with `pnpm exec prisma migrate deploy` through a controlled workflow (never during frontend builds, API requests, or serverless cold starts).
4. Deploy compatible backend (`nazem-backend`) and frontend (`nazem-frontend`).
5. Run smoke tests, verify health endpoints, and monitor errors (Sentry + logs).

Use expand-and-contract (backward-compatible) migrations so application deploys and rollbacks never break running schemas.

## 3. Rollback & Recovery

- **Application rollback**: Use Vercel deployment rollback.
- **Database note**: Rolling back app code does **not** roll back schema migrations. Keep changes backward-compatible and verify Neon point-in-time restore and retention limits before public release.
