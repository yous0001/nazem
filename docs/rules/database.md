# Database & Prisma Rules

- Provider: **Neon PostgreSQL**. ORM: **Prisma** with **Prisma Migrate**.
- Naming: `snake_case` plural tables, `snake_case` columns, UUID primary keys, `PascalCase` models, `camelCase` fields (`@map` / `@@map`).
- Always scope private queries by authenticated `userId`. Use composite foreign keys `(user_id, entity_id)` where appropriate.
- Explicit deletion policies (`RESTRICT`, `CASCADE`, `SET NULL`) matching business rules.
- Keep transactions short; never make external HTTP calls inside DB transactions.
- **Connections**: Pooled `DATABASE_URL` at runtime; direct `DIRECT_URL` for migrations. Reuse Prisma Client per warm instance.
- **Migrations**: Commit all SQL migrations, review generated SQL, use custom SQL for partial unique indexes and CHECK constraints. Never run `db push`, `migrate dev`, or `migrate reset` against production.
- **Raw SQL**: Allowed only when Prisma cannot express a query safely/efficiently (analytics, CHECK constraints, `SKIP LOCKED` job claiming). Always parameterize, document why, scope by `userId`, and cover with integration tests.
- Never create tables for unimplemented future features without a concrete requirement.
