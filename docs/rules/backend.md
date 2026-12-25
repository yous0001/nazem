# Backend Rules (`backend/`)

- Modular monolith using NestJS + TypeScript + Prisma + PostgreSQL (Neon).
- Layering: **Controllers → Services → Repositories → PrismaService**.
  - Controllers handle routing, validated DTOs, auth context, and explicit response DTOs. Never run Prisma queries directly.
  - Services own business rules, invariants, transactions, ownership checks, and optimistic concurrency (`version`, HTTP `409`).
  - Repositories encapsulate Prisma queries, always user-scoped, with explicit `select`/`include` and transaction client support.
- DTOs validate inputs with `class-validator` and reject unexpected properties (prevent mass assignment).
- Mappers convert persistence models to public response DTOs. Never expose Prisma models directly.
- Shared `bootstrap.ts` configures validation, exception filters, CORS, Pino logging, and Swagger for both local dev and Vercel deployment.
- **Serverless rules**: Stateless requests, no persistent in-memory state, no local filesystem persistence, no persistent timers/loops/workers, reuse Prisma Client per warm instance, bounded batch sizes, idempotent jobs.
- Never import from `frontend/`.
