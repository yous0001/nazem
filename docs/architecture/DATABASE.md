# Database Architecture — Nazem (نظم)

## 1. Provider & ORM

- **Database**: PostgreSQL hosted on **Neon**
- **ORM**: **Prisma** with **Prisma Migrate**
- **Primary Keys**: UUID (`@db.Uuid`)
- **Naming**: `snake_case` plural tables, `snake_case` columns in PostgreSQL; `PascalCase` singular models, `camelCase` fields in Prisma via `@map` / `@@map`.

## 2. Environments

| Environment | Database Target |
|---|---|
| Development | Isolated Neon dev branch or local PostgreSQL (Docker) |
| Testing | Dedicated isolated PostgreSQL database (never production) |
| Staging | Isolated Neon branch or project |
| Preview (PR) | Isolated Neon branch (never production credentials) |
| Production | Dedicated protected Neon production environment |

## 3. Planned Tables (Incremental by Phase)

Tables are created only when their phase is implemented:

| Table | Responsibility |
|---|---|
| `users` | User identities (unique normalized email) |
| `sessions` | Refresh-token sessions |
| `user_preferences` | 1:1 typed user settings |
| `spaces` | Organization boundaries |
| `projects` | Project grouping |
| `categories` | Activity classification |
| `tags` | Flexible labels |
| `tasks` | Task lifecycle |
| `task_tags` | M:N join table (`tasks` ↔ `tags`) |
| `task_checklist_items` | Ordered checklist items inside a task |
| `time_blocks` | Scheduled `TIMED` / `ALL_DAY` blocks |
| `time_entries` | Actual historical tracked time |
| `focus_sessions` | Focus session lifecycle |
| `focus_session_intervals` | Active work intervals for pause/resume |
| `recurrence_rules` | RRule definitions with timezone |
| `recurrence_exceptions` | Deleted/modified occurrence records |
| `task_templates` | Reusable task definitions |
| `routine_templates` | Reusable daily schedules |
| `routine_template_items` | Activities inside routines |
| `reminders` | Scheduled reminder records |
| `notifications` | In-app notifications |
| `push_subscriptions` | Browser push subscriptions |
| `calendar_connections` | External calendar integrations |
| `idempotency_keys` | Retry-safe operation keys |
| `job_outbox` | Durable transactional background jobs |

## 4. Key Constraints & Partial Unique Indexes

1. **Time Block consistency** (`time_blocks`):
   - `TIMED`: `start_at IS NOT NULL AND end_at IS NOT NULL AND end_at > start_at AND local_date IS NULL`
   - `ALL_DAY`: `local_date IS NOT NULL AND start_at IS NULL AND end_at IS NULL`
   - `version > 0`
   - No exclusion constraint on overlaps (overlaps are allowed with warnings).
2. **One active/paused focus session per user**:
   ```sql
   CREATE UNIQUE INDEX focus_sessions_one_active_per_user
   ON focus_sessions (user_id)
   WHERE status IN ('ACTIVE', 'PAUSED');
   ```
3. **Recurrence occurrence uniqueness**:
   ```sql
   CREATE UNIQUE INDEX tasks_recurrence_occurrence_unique
   ON tasks (user_id, recurrence_rule_id, occurrence_key)
   WHERE recurrence_rule_id IS NOT NULL AND occurrence_key IS NOT NULL;
   ```
4. **Composite ownership foreign keys**: Reference owned entities by `(user_id, entity_id)` where appropriate so cross-user links fail at the DB layer as well as in application services.
5. **Time Entries**: Enforce `end_at > start_at`.

## 5. Connections & Pooling

- `DATABASE_URL`: Neon pooled connection for runtime traffic.
- `DATABASE_URL_UNPOOLED`: Neon direct connection for Prisma migrations and admin tasks.
- Reuse a single `PrismaClient` per warm serverless instance; do not create or disconnect per request.
- Keep Vercel compute region close to the Neon database region.

## 6. Migrations & Search

- Use `prisma migrate dev` in local development and `prisma migrate deploy` in controlled CI/production deployment workflows.
- Commit all SQL migrations; use custom SQL migrations for partial indexes and CHECK constraints.
- Never run `db push`, `migrate dev`, or `migrate reset` against production.
- Initial search uses PostgreSQL queries scoped by `user_id` (evaluate FTS / `pg_trgm` later; test both Arabic and English).
