# ADR-001: Use PostgreSQL on Neon with Prisma ORM

- **Status**: Accepted
- **Date**: 2026-12-25

## Context
Nazem requires strong relational integrity across users, spaces, projects, tasks, time blocks, time entries, focus sessions, and recurrence rules, with low initial cost and serverless compatibility.

## Decision
Use **PostgreSQL** hosted on **Neon** as the primary database, accessed through **Prisma ORM** and versioned with **Prisma Migrate**. Use UUID primary keys, composite ownership foreign keys where appropriate, and pooled runtime connections (`DATABASE_URL`) paired with direct migration connections (`DIRECT_URL`).

## Consequences
- Replaces MongoDB, Mongoose, and MongoDB Atlas completely.
- Enables DB-level CHECK constraints, partial unique indexes, transactions, and reliable relational analytics.
- Requires careful connection reuse and pooling for serverless invocations.
