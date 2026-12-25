# Neon PostgreSQL Setup — Nazem (نظم)

## 1. Database Environments

- **Development**: Isolated Neon development branch (or optional local PostgreSQL via `infrastructure/docker-compose.yml`).
- **Testing**: Dedicated isolated PostgreSQL database (never production).
- **Preview**: Isolated Neon branch; never pass production credentials to preview deployments.
- **Staging**: Dedicated Neon staging branch or project.
- **Production**: Protected Neon production database.

## 2. Connection Strings

- `DATABASE_URL`: Neon **pooled** connection string for runtime NestJS traffic.
- `DATABASE_URL_UNPOOLED`: Neon **direct** connection string for Prisma Migrate and administrative operations.

Keep the Neon region aligned with the Vercel deployment region to minimize latency.

## 3. Backups & Cost Discipline

- Verify Neon point-in-time restore window and backup retention for your plan before public launch.
- Test restoring into an isolated branch/database.
- Monitor compute hours, connection usage, storage, and query latency.
