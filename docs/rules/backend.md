# Backend Rules (`backend/`)

- Modular monolith using NestJS + TypeScript + Prisma + PostgreSQL (Neon).
- Layering: **Controllers → Services → Repositories → PrismaService**.
  - Controllers handle routing, validated DTOs, auth context, and explicit response DTOs. Never run Prisma queries directly.
  - Services own business rules, invariants, transactions, ownership checks, and optimistic concurrency (`version`, HTTP `409`).
  - Repositories encapsulate Prisma queries, always user-scoped, with explicit `select`/`include` and transaction client support.
- DTOs validate inputs with `class-validator` and reject unexpected properties (prevent mass assignment).
- Mappers convert persistence models to public response DTOs. Never expose Prisma models directly.
- Shared `bootstrap.ts` configures validation, exception filters, CORS, Pino logging, and Swagger for both local dev and Vercel deployment.
- **Module options convention (`*.options.ts`)**: Feature and shared modules define a dedicated `<module>.options.ts` file (with an exported injection `Symbol`, typed options interface, defaults, and factory reading from `ConfigService`). Keep configuration and limits out of controllers and services.
- **Shared uploads (provider pattern)**: All file uploads go through `UploadsModule` (`backend/src/modules/uploads/`), which binds a `STORAGE_PROVIDER` token to a `StorageProvider` implementation (default: `R2StorageProvider` for Cloudflare R2 using `@aws-sdk/client-s3`). Always use `multer` `memoryStorage()` on serverless hosts — never write uploaded files to local disk.
- **Serverless rules**: Stateless requests, no persistent in-memory state, no local filesystem persistence, no persistent timers/loops/workers, reuse Prisma Client per warm instance, bounded batch sizes, idempotent jobs.
- Never import from `frontend/`.
