# Nazem (نظم) — Master Plan Architecture Update

## 1. Mandatory Update Instructions

Update the existing Nazem Master Product & Technical Implementation Plan (`PLAN.md`) according to this document.

The existing master plan remains the foundation of the project.

### Preservation Requirements

- Preserve all existing business requirements.
- Preserve all existing functional requirements.
- Preserve all existing features.
- Preserve all existing UI/UX requirements.
- Preserve all existing implementation phases.
- Preserve all existing acceptance criteria.
- Preserve all existing coding conventions.
- Preserve all existing security requirements.
- Preserve all existing testing requirements.
- Preserve all existing AI coding agent instructions.
- Preserve all existing documentation requirements.
- Preserve all existing performance requirements.
- Preserve all existing future expansion plans.
- Preserve the original level of detail.
- Do not summarize or shorten the existing master plan.
- Do not remove any section unless its content is directly incompatible with the updated architecture.
- Replace incompatible technical requirements with equivalent PostgreSQL, Prisma, Neon, and Vercel requirements.
- Update all affected examples, code snippets, environment variables, diagrams, database models, deployment instructions, and acceptance criteria.
- Ensure there are no contradictory architectural decisions remaining in the final document.

The final PLAN.md must be a complete standalone master specification, not a collection of disconnected amendments.

---

# PART I — UPDATED PROJECT OVERVIEW

## 2. Project Identity

| Property | Value |
|---|---|
| English Name | Nazem |
| Arabic Name | نظم |
| Product Type | Personal Productivity and Time Management |
| Platform | Responsive Web Application and PWA |
| Frontend | React + Vite + TypeScript |
| Backend | NestJS + TypeScript |
| Database | PostgreSQL |
| Database Provider | Neon |
| ORM | Prisma |
| Architecture | Modular Monolith |
| Repository | Single repository |
| Project Structure | Independent frontend and backend folders |
| Frontend Hosting | Vercel |
| Backend Hosting | Vercel |
| API Architecture | Versioned REST API |
| Initial Audience | Personal use |
| Future Audience | Public SaaS users |
| Design Inspiration | Structured + Linear |
| Languages | English and Arabic |

### Branding Rules

- The English product name is Nazem.
- The Arabic product name is نظم.
- Do not use ناظم as the Arabic product name.
- Use the correct product name throughout the application, documentation, metadata, onboarding, authentication screens, PWA manifest, and marketing materials.
- Use `nazem` for repository names, package names, and technical identifiers.

---

# PART II — UPDATED TECHNOLOGY STACK

## 3. Approved Technology Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React |
| Frontend Build Tool | Vite |
| Backend Framework | NestJS |
| Programming Language | TypeScript |
| Runtime | Node.js LTS supported by Vercel |
| Database | PostgreSQL |
| Database Hosting | Neon |
| ORM | Prisma |
| Package Manager | pnpm |
| Repository Management | Single repository with independent applications |
| Routing | React Router |
| Styling | Tailwind CSS |
| UI Components | shadcn/ui |
| Icons | Lucide React |
| Server State | TanStack Query |
| Client State | Zustand |
| Forms | React Hook Form |
| Frontend Validation | Zod |
| Backend Validation | class-validator |
| Drag and Drop | dnd-kit |
| Date Management | date-fns with timezone utilities |
| Recurrence | RRule-compatible library |
| Localization | i18next |
| Charts | Recharts |
| Authentication | JWT + Refresh Tokens |
| Password Hashing | Argon2id |
| API Documentation | Swagger/OpenAPI |
| Scheduled Operations | Vercel Cron or managed scheduling service |
| Background Processing | Serverless-compatible jobs |
| Real-Time Synchronization | Managed real-time service or polling |
| Optional Cache | Upstash Redis |
| Optional Durable Job Delivery | Upstash QStash or equivalent |
| Backend Testing | Jest + Supertest |
| Frontend Testing | Vitest + React Testing Library |
| E2E Testing | Playwright |
| Logging | Pino |
| Monitoring | Sentry |
| Frontend Deployment | Vercel |
| Backend Deployment | Vercel |
| CI/CD | GitHub Actions + Vercel |
| Local Database | PostgreSQL through Docker or isolated Neon development branch |
| Future File Storage | Cloudflare R2 |

### Technology Rules

- Use stable and compatible dependency versions.
- Pin Node.js and pnpm versions.
- Use strict TypeScript configuration.
- Avoid unnecessary dependencies.
- Do not introduce Redis during the foundation phase unless required.
- Do not introduce background processing infrastructure before implementing features that require it.
- Do not introduce microservices.
- Do not introduce Kubernetes.
- Do not require Turborepo.
- Do not require MongoDB or Mongoose.
- Do not require persistent backend containers in production.
- Do not introduce a managed service without documenting its purpose, limitations, and expected cost.

---

# PART III — REPOSITORY AND PROJECT STRUCTURE

## 4. Repository Architecture

Nazem must use one Git repository containing two independent applications:

1. Frontend.
2. Backend.

Both applications must exist directly inside the same parent directory.

Do not use an `apps/web` and `apps/api` directory structure.

Do not require a complex monorepo build orchestration system.

Each application must have:

- Its own package.json.
- Its own dependency management.
- Its own lockfile.
- Its own TypeScript configuration.
- Its own environment configuration.
- Its own development commands.
- Its own testing configuration.
- Its own build commands.
- Its own deployment configuration.
- Its own Vercel project.

## 5. Root Directory Structure

```text
nazem/
├── backend/
├── frontend/
│
├── docs/
│   ├── business/
│   │   ├── PRD.md
│   │   ├── BUSINESS_RULES.md
│   │   └── USER_FLOWS.md
│   │
│   ├── architecture/
│   │   ├── ARCHITECTURE.md
│   │   ├── DATABASE.md
│   │   ├── API.md
│   │   └── decisions/
│   │
│   ├── rules/
│   │   ├── general.md
│   │   ├── backend.md
│   │   ├── frontend.md
│   │   ├── database.md
│   │   ├── security.md
│   │   ├── testing.md
│   │   └── git.md
│   │
│   ├── design/
│   │   ├── DESIGN_SYSTEM.md
│   │   └── UI_UX.md
│   │
│   ├── features/
│   │
│   └── deployment/
│       ├── DEPLOYMENT.md
│       ├── VERCEL.md
│       ├── NEON.md
│       └── ENVIRONMENT_VARIABLES.md
│
├── infrastructure/
│   └── docker-compose.yml
│
├── scripts/
│
├── .github/
│   └── workflows/
│       ├── backend-ci.yml
│       ├── frontend-ci.yml
│       └── database-migrations.yml
│
├── AGENTS.md
├── PLAN.md
├── README.md
├── CHANGELOG.md
├── package.json
├── .editorconfig
├── .gitignore
└── .prettierrc
```

The root package.json may provide convenience commands for running both applications.

It must not make the applications dependent on each other at runtime.

## 6. Application Independence Rules

- The frontend must not import backend implementation files.
- The backend must not import frontend implementation files.
- Frontend dependencies must remain inside the frontend application.
- Backend dependencies must remain inside the backend application.
- Both applications must be independently buildable.
- Both applications must be independently testable.
- Both applications must be independently deployable.
- A frontend-only change should not require a backend deployment.
- A backend-only change should not require a frontend deployment.
- Communication between applications must occur through documented API contracts.
- Shared configuration must not introduce deployment dependencies between applications.

## 7. API Contract Sharing

Use OpenAPI as the authoritative external API contract.

The backend must generate an OpenAPI specification from NestJS DTOs and Swagger metadata.

The frontend should generate TypeScript API contracts from the OpenAPI specification.

Proposed frontend location:

```text
frontend/src/types/generated/
└── api.types.ts
```

Rules:

- Generated API contracts must not be manually edited.
- Prisma models must not be directly exposed to the frontend.
- Backend internal types must not be imported into the frontend.
- API response contracts must remain independent of persistence models.
- Contract generation must be documented.
- CI should detect incompatible API contract changes.
- Avoid maintaining multiple conflicting definitions of the same API contract.

---

# PART IV — BACKEND ARCHITECTURE

## 8. Backend Directory Structure

```text
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── src/
│   ├── core/
│   │   ├── config/
│   │   ├── database/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── logging/
│   │   ├── security/
│   │   └── jobs/
│   │
│   ├── common/
│   │   ├── decorators/
│   │   ├── guards/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   ├── pipes/
│   │   ├── exceptions/
│   │   ├── repositories/
│   │   ├── constants/
│   │   ├── types/
│   │   └── utils/
│   │
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── sessions/
│   │   ├── preferences/
│   │   ├── spaces/
│   │   ├── projects/
│   │   ├── categories/
│   │   ├── tags/
│   │   ├── tasks/
│   │   ├── scheduling/
│   │   ├── recurrence/
│   │   ├── templates/
│   │   ├── focus/
│   │   ├── time-tracking/
│   │   ├── notifications/
│   │   ├── analytics/
│   │   ├── integrations/
│   │   ├── exports/
│   │   ├── jobs/
│   │   └── health/
│   │
│   ├── bootstrap.ts
│   ├── app.module.ts
│   └── main.ts
│
├── test/
│   ├── integration/
│   ├── e2e/
│   ├── fixtures/
│   └── helpers/
│
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── nest-cli.json
├── prisma.config.ts
├── tsconfig.json
├── tsconfig.build.json
├── vercel.json
├── package.json
└── pnpm-lock.yaml
```

Create directories only when required.

The exact Prisma configuration and Vercel entry point must follow the selected stable framework versions.

## 9. Backend Feature Structure

Example Tasks module:

```text
modules/tasks/
├── controllers/
│   └── tasks.controller.ts
│
├── services/
│   ├── tasks.service.ts
│   ├── task-status.service.ts
│   └── task-ownership.service.ts
│
├── repositories/
│   └── tasks.repository.ts
│
├── dto/
│   ├── requests/
│   │   ├── create-task.dto.ts
│   │   ├── update-task.dto.ts
│   │   └── query-tasks.dto.ts
│   └── responses/
│       └── task-response.dto.ts
│
├── types/
│   ├── public/
│   │   ├── interfaces/
│   │   └── enums/
│   └── internal/
│       ├── interfaces/
│       └── types/
│
├── constants/
├── mappers/
├── utils/
├── tests/
└── tasks.module.ts
```

Preserve all existing backend module ownership rules.

Replace Mongoose schemas with Prisma persistence models.

## 10. Backend Request Flow

```text
HTTP Request
    |
Authentication / Authorization Guards
    |
Validation Pipes
    |
Controller
    |
Application Service
    |
Repository
    |
Prisma Service
    |
PostgreSQL
    |
Neon
```

### Controllers

- Handle HTTP routing.
- Receive validated DTOs.
- Extract authenticated user context.
- Delegate operations to services.
- Return explicit response contracts.
- Do not execute Prisma queries directly.
- Do not contain complex business logic.

### Services

- Implement business rules.
- Validate domain invariants.
- Coordinate repositories.
- Coordinate module operations.
- Handle transactions.
- Enforce resource ownership.
- Implement concurrency control.
- Remain independent of HTTP transport details where practical.

### Repositories

- Own database access.
- Encapsulate Prisma queries.
- Implement user-scoped operations.
- Support pagination.
- Support transaction clients.
- Use explicit field selection.
- Avoid exposing persistence implementation details outside the owning module.

### Prisma Service

- Provide controlled Prisma Client access.
- Reuse database clients within warm serverless instances.
- Avoid creating a new database client for every request.
- Support transactions.
- Support connection configuration appropriate for Neon and Vercel.

### DTOs

- Validate external requests.
- Reject unexpected properties.
- Document API contracts.
- Define explicit response structures.
- Prevent mass assignment.

### Mappers

- Convert persistence models into response contracts.
- Prevent exposure of sensitive internal fields.
- Normalize identifiers and timestamps.
- Keep database models separate from public API models.

---

# PART V — FRONTEND ARCHITECTURE

## 11. Frontend Directory Structure

```text
frontend/
├── public/
│   ├── icons/
│   └── manifest.webmanifest
│
├── src/
│   ├── app/
│   │   ├── providers/
│   │   ├── router/
│   │   ├── config/
│   │   └── app.tsx
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── onboarding/
│   │   ├── timeline/
│   │   ├── tasks/
│   │   ├── inbox/
│   │   ├── calendar/
│   │   ├── spaces/
│   │   ├── projects/
│   │   ├── categories/
│   │   ├── tags/
│   │   ├── recurrence/
│   │   ├── templates/
│   │   ├── focus/
│   │   ├── time-tracking/
│   │   ├── analytics/
│   │   ├── notifications/
│   │   └── settings/
│   │
│   ├── components/
│   │   ├── ui/
│   │   └── shared/
│   │
│   ├── layouts/
│   ├── pages/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── stores/
│   ├── types/
│   │   └── generated/
│   ├── constants/
│   ├── utils/
│   ├── styles/
│   ├── assets/
│   ├── locales/
│   │   ├── en/
│   │   └── ar/
│   └── main.tsx
│
├── tests/
├── .env.example
├── .gitignore
├── eslint.config.js
├── components.json
├── index.html
├── vite.config.ts
├── tsconfig.json
├── vercel.json
├── package.json
└── pnpm-lock.yaml
```

All existing frontend feature structures, state management rules, timeline interactions, accessibility requirements, localization requirements, and design system requirements remain mandatory.

---

# PART VI — POSTGRESQL DATABASE ARCHITECTURE

## 12. Database Provider

Use Neon as the managed PostgreSQL database provider.

Neon will provide the primary database infrastructure for Nazem.

### Database Objectives

- Strong relational integrity.
- Reliable transactions.
- Type-safe database access.
- Version-controlled migrations.
- Efficient analytical queries.
- Secure multi-user data isolation.
- Serverless-compatible connections.
- Low initial infrastructure costs.
- Independent development and production environments.

## 13. Database Environments

Maintain isolated database environments:

- Development.
- Testing.
- Staging.
- Production.

Recommended approach:

- Use a Neon development branch or local PostgreSQL for development.
- Use an isolated PostgreSQL database for automated tests.
- Use an isolated Neon branch or project for staging.
- Use a dedicated protected Neon production environment.
- Use isolated database branches for preview deployments when appropriate.

Never allow automated tests to modify production data.

Do not expose production credentials to preview deployments.

## 14. Core Domain Model

Preserve the original architectural separation between:

- Tasks.
- Scheduled time blocks.
- Actual time entries.
- Focus sessions.

A task represents what needs to be done.

A time block represents when the user plans to do it.

A time entry represents when the user actually worked on it.

A focus session represents the lifecycle of a timer or focused work session.

These entities must remain separate relational models.

```text
User
 ├── Preferences
 ├── Sessions
 ├── Spaces
 │    ├── Projects
 │    ├── Categories
 │    └── Tasks
 │         ├── Checklist Items
 │         ├── Task Tags
 │         ├── Time Blocks
 │         ├── Time Entries
 │         └── Reminders
 │
 ├── Tags
 ├── Focus Sessions
 ├── Recurrence Rules
 ├── Task Templates
 ├── Routine Templates
 ├── Notifications
 └── Calendar Connections
```

## 15. PostgreSQL Tables

Replace the original MongoDB collections with the following relational tables.

| Table | Responsibility |
|---|---|
| users | User identities |
| sessions | Authentication sessions |
| user_preferences | User settings |
| spaces | Personal organization boundaries |
| projects | Project organization |
| categories | Activity classification |
| tags | Flexible task labels |
| tasks | Task lifecycle |
| task_tags | Many-to-many task and tag relationships |
| task_checklist_items | Task checklist items |
| time_blocks | Scheduled activities |
| time_entries | Actual tracked time |
| focus_sessions | Focus session lifecycle |
| focus_session_intervals | Active focus intervals |
| recurrence_rules | Recurrence definitions |
| recurrence_exceptions | Modified or deleted occurrences |
| task_templates | Reusable task definitions |
| routine_templates | Reusable schedules |
| routine_template_items | Activities inside routines |
| reminders | Scheduled reminders |
| notifications | In-app notifications |
| push_subscriptions | Browser push subscriptions |
| calendar_connections | External calendar integrations |
| idempotency_keys | Retry-safe operations |
| job_outbox | Durable background operation records |

Tables must be introduced incrementally according to the existing implementation phases.

Do not create tables for unimplemented future features without a concrete requirement.

## 16. Database Naming Conventions

| Entity | Convention | Example |
|---|---|---|
| PostgreSQL Tables | snake_case plural | time_blocks |
| PostgreSQL Columns | snake_case | user_id |
| Prisma Models | PascalCase singular | TimeBlock |
| Prisma Fields | camelCase | userId |
| Primary Keys | UUID | id |
| Foreign Keys | snake_case | task_id |
| Database Enums | Consistent documented naming | TaskStatus |
| Indexes | Descriptive names | tasks_user_status_idx |
| Unique Constraints | Descriptive names | tasks_occurrence_unique |

Use Prisma `@map` and `@@map` to maintain consistent PostgreSQL naming.

## 17. Primary Keys

Use UUID identifiers for domain entities.

Rules:

- Use a consistent UUID generation strategy.
- Do not expose sequential database identifiers unnecessarily.
- Validate UUID identifiers in API requests.
- Do not treat UUIDs as authorization mechanisms.
- Enforce ownership regardless of identifier unpredictability.

## 18. Proposed Prisma Task Model

The following model is illustrative and must be finalized alongside its related models.

```prisma
enum TaskStatus {
  PENDING
  IN_PROGRESS
  COMPLETED
  SKIPPED
}

enum TaskPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum DeadlineKind {
  DATE
  DATETIME
}

model Task {
  id                       String        @id @default(uuid()) @db.Uuid
  userId                   String        @map("user_id") @db.Uuid
  spaceId                  String        @map("space_id") @db.Uuid
  projectId                String?       @map("project_id") @db.Uuid
  categoryId               String?       @map("category_id") @db.Uuid

  title                    String        @db.VarChar(255)
  description              String?

  status                   TaskStatus    @default(PENDING)
  priority                 TaskPriority  @default(MEDIUM)

  estimatedDurationMinutes Int?          @map("estimated_duration_minutes")

  deadlineKind             DeadlineKind? @map("deadline_kind")
  deadlineDate             DateTime?     @map("deadline_date") @db.Date
  dueAt                    DateTime?     @map("due_at") @db.Timestamptz(3)

  color                    String?
  iconType                 String?       @map("icon_type")
  iconValue                String?       @map("icon_value")

  recurrenceRuleId         String?       @map("recurrence_rule_id") @db.Uuid
  occurrenceKey            String?       @map("occurrence_key")

  completedAt              DateTime?     @map("completed_at") @db.Timestamptz(3)
  archivedAt               DateTime?     @map("archived_at") @db.Timestamptz(3)

  version                  Int           @default(1)

  createdAt                DateTime      @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt                DateTime      @updatedAt @map("updated_at") @db.Timestamptz(3)

  @@unique([userId, id])
  @@index([userId, status, createdAt])
  @@index([userId, spaceId, status])
  @@index([userId, projectId, status])
  @@index([userId, dueAt])
  @@index([userId, deadlineDate])
  @@map("tasks")
}
```

The final model must include:

- User relation.
- Space relation.
- Optional project relation.
- Optional category relation.
- Task tags.
- Checklist items.
- Time blocks.
- Time entries.
- Recurrence relations.
- Reminder relations.
- Ownership-compatible foreign keys.
- Explicit deletion behavior.
- Recurrence uniqueness constraints.
- Deadline consistency constraints.

The example is not a complete executable database schema.

## 19. Task Tags

Use a many-to-many relationship between tasks and tags.

Use an explicit `task_tags` join table.

Requirements:

- Prevent duplicate task and tag associations.
- Validate that both resources belong to the same user.
- Support efficient filtering by tag.
- Preserve unrelated task data when removing tags.

## 20. Checklist Items

Use a dedicated `task_checklist_items` table.

Properties:

- id.
- userId.
- taskId.
- title.
- isCompleted.
- position.
- completedAt.
- createdAt.
- updatedAt.

Checklist items remain part of the task aggregate.

They do not become independently schedulable tasks.

All existing checklist business rules remain unchanged.

## 21. Time Blocks

Support two time block types:

- TIMED.
- ALL_DAY.

Proposed Prisma model:

```prisma
enum TimeBlockKind {
  TIMED
  ALL_DAY
}

model TimeBlock {
  id        String        @id @default(uuid()) @db.Uuid
  userId    String        @map("user_id") @db.Uuid
  taskId    String        @map("task_id") @db.Uuid

  kind      TimeBlockKind

  startAt   DateTime?     @map("start_at") @db.Timestamptz(3)
  endAt     DateTime?     @map("end_at") @db.Timestamptz(3)
  localDate DateTime?     @map("local_date") @db.Date

  timezone  String
  version   Int           @default(1)

  createdAt DateTime      @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt DateTime      @updatedAt @map("updated_at") @db.Timestamptz(3)

  @@index([userId, startAt])
  @@index([userId, endAt])
  @@index([userId, localDate])
  @@index([userId, taskId])
  @@map("time_blocks")
}
```

Add PostgreSQL constraints to enforce:

- Timed blocks require startAt and endAt.
- Timed blocks must not contain an all-day local date.
- End time must be after start time.
- All-day blocks require localDate.
- All-day blocks must not contain timed interval fields.
- Task references must belong to the same user.
- Version values must be positive.

Overlapping scheduled blocks must remain allowed.

Do not add an exclusion constraint that prevents overlapping scheduled tasks.

## 22. Time Entries

Actual tracked time must remain separate from scheduled time.

Properties:

- id.
- userId.
- taskId.
- timeBlockId.
- focusSessionId.
- startAt.
- endAt.
- source.
- createdAt.
- updatedAt.

Requirements:

- Use PostgreSQL timestamptz for absolute timestamps.
- Enforce endAt greater than startAt.
- Preserve historical time entries.
- Validate optional task and time block references.
- Prevent duplicate entries generated by retried focus completion requests.
- Preserve the original warning-based handling of overlapping actual time entries.

## 23. Focus Sessions

Use relational focus session models.

Focus session statuses:

- ACTIVE.
- PAUSED.
- COMPLETED.
- CANCELLED.

Use a dedicated `focus_session_intervals` table to preserve active work intervals.

Implement a PostgreSQL partial unique index:

```sql
CREATE UNIQUE INDEX focus_sessions_one_active_per_user
ON focus_sessions (user_id)
WHERE status IN ('ACTIVE', 'PAUSED');
```

This constraint ensures that concurrent requests cannot create multiple active or paused sessions for one user.

Additional requirements:

- Use transactions for state transitions.
- Validate allowed status transitions.
- Use timestamps instead of persistent server timers.
- Preserve pause and resume history.
- Make focus completion idempotent.
- Create actual time entries atomically.
- Handle concurrent requests from multiple devices.

## 24. Recurrence Rules

Preserve the existing RRule-compatible recurrence strategy.

Use:

- recurrence_rules.
- recurrence_exceptions.
- Generated task occurrences.

Requirements:

- Preserve intended local time.
- Preserve the recurrence timezone.
- Materialize occurrences within a bounded window.
- Initially use the proposed 90-day generation window.
- Generate additional occurrences when navigating beyond the existing window.
- Preserve deleted occurrence exceptions.
- Preserve individually modified occurrences.
- Support editing this occurrence, future occurrences, or all occurrences.
- Preserve historical completed tasks.
- Prevent duplicate occurrences.

Use a PostgreSQL unique index for recurrence occurrence identity.

```sql
CREATE UNIQUE INDEX tasks_recurrence_occurrence_unique
ON tasks (
  user_id,
  recurrence_rule_id,
  occurrence_key
)
WHERE recurrence_rule_id IS NOT NULL
  AND occurrence_key IS NOT NULL;
```

Add appropriate consistency constraints for recurrence fields.

## 25. User Preferences

Preserve all existing user preferences, including:

- Language.
- Timezone.
- Theme.
- Accent color.
- Time format.
- First day of the week.
- Wake-up time.
- Bedtime.
- Default task duration.
- Timeline snap interval.
- Timeline density.
- Focus duration.
- Short break duration.
- Long break duration.
- Notification settings.
- Quiet hours.

Use a one-to-one relationship between users and user_preferences.

Use a unique userId constraint.

Prefer typed relational columns for stable settings.

JSONB may be used for flexible configuration where justified.

Do not use JSONB as a replacement for proper relational modeling.

## 26. Foreign Key Strategy

Use PostgreSQL foreign keys to enforce relational integrity.

Relationships must have explicit deletion policies.

Supported policies include:

- RESTRICT.
- CASCADE.
- SET NULL.

Choose deletion policies based on business requirements rather than convenience.

Examples:

- Deleting a task may delete its checklist items.
- Removing a tag may delete its join-table associations.
- Archiving a project must preserve its tasks.
- Removing a category must not delete its tasks.
- Removing a time block must not delete its task.
- Historical time entries must follow the documented preservation policy.

Where historical records must survive deletion, use archival, anonymization, nullable references, or explicit historical snapshots as appropriate.

## 27. Database Ownership and User Isolation

Every user-owned entity must be associated with its owner.

All private resource queries must include authenticated user scope.

Example:

```typescript
async findOwnedTask(
  userId: string,
  taskId: string,
): Promise<Task | null> {
  return this.prisma.task.findFirst({
    where: {
      id: taskId,
      userId,
    },
  });
}
```

Where appropriate, use composite foreign keys to prevent cross-user references at the database level.

For example, a time block should reference a task using both userId and taskId.

Requirements:

- Never trust userId supplied by the frontend.
- Obtain userId from the authenticated session.
- Validate ownership of referenced resources.
- Prevent cross-user task assignments.
- Prevent cross-user project references.
- Prevent cross-user tag associations.
- Prevent cross-user scheduling.
- Prevent cross-user data exports.
- Test cross-user access for every private resource.

### Optional Row-Level Security

PostgreSQL Row-Level Security may be introduced as an additional defense layer.

If introduced:

- Document database roles.
- Use a restricted application runtime role.
- Define explicit policies.
- Ensure connection pooling does not leak user context.
- Use transaction-scoped identity context.
- Test isolation through the actual production database access strategy.

RLS must not replace application-level authorization.

## 28. Database Indexing Strategy

Preserve the original indexing objectives using PostgreSQL indexes.

### Users

- Unique normalized email.

### Sessions

- user_id.
- expires_at.
- Appropriate indexes for active sessions.

### Tasks

- user_id + status + created_at.
- user_id + space_id + status.
- user_id + project_id + status.
- user_id + due_at.
- user_id + deadline_date.
- Partial recurrence occurrence uniqueness.

### Time Blocks

- user_id + start_at.
- user_id + end_at.
- user_id + local_date.
- user_id + task_id.

### Time Entries

- user_id + start_at.
- user_id + task_id.
- user_id + focus_session_id.

### Focus Sessions

- user_id + status.
- Partial unique active-session index.

### Reminders

- status + scheduled_at.

### Notifications

- user_id + created_at.

### Job Outbox

- status + available_at.
- Unique idempotency key where applicable.

Rules:

- Create indexes based on real query patterns.
- Avoid unnecessary indexes.
- Use EXPLAIN ANALYZE for performance investigation.
- Consider partial indexes for frequently queried active records.
- Consider advanced PostgreSQL indexing only after measurement.
- Avoid premature database optimization.

## 29. Search Strategy

Initial search should use PostgreSQL-supported queries.

Requirements:

- Search task titles.
- Search task descriptions.
- Filter by spaces.
- Filter by projects.
- Filter by categories.
- Filter by tags.
- Filter by priority.
- Filter by status.
- Filter by date range.
- Enforce ownership.

Consider PostgreSQL full-text search or pg_trgm when search requirements justify them.

Arabic and English search behavior must be tested.

Do not introduce Elasticsearch or another dedicated search engine during the MVP.

## 30. Timezone Strategy

Preserve all original timezone requirements.

Use:

- PostgreSQL timestamptz for absolute timestamps.
- PostgreSQL date for all-day dates.
- IANA timezone identifiers for user preferences.
- Local HH:mm values for wake-up and bedtime.
- Local recurrence semantics for recurring activities.

Example timezone:

```text
Africa/Cairo
```

Requirements:

- Never depend on the server's local timezone.
- Handle daylight-saving transitions.
- Handle ambiguous local times.
- Handle nonexistent local times.
- Handle cross-midnight tasks.
- Handle cross-midnight planning windows.
- Handle local date boundaries.
- Handle user timezone changes.
- Split analytical intervals correctly across reporting dates.

Existing timed blocks should preserve their absolute timestamps when the display timezone changes.

Recurring schedules should preserve their original local-time semantics.

All-day dates must preserve their intended calendar date.

API timestamps must be serialized as ISO 8601 strings.

Date-only values must be serialized as YYYY-MM-DD without unintended timezone conversion.

## 31. Transactions

Use Prisma transactions for operations requiring atomic changes.

Examples:

- Create a task and its initial time block.
- Apply a daily routine.
- Copy an existing day.
- Finish a focus session and create time entries.
- Modify recurring schedules.
- Update task tags.
- Reorder checklist items.
- Perform account deletion operations.
- Create business records and associated durable jobs.

Requirements:

- Keep transactions short.
- Avoid external HTTP calls inside database transactions.
- Use appropriate isolation levels.
- Handle serialization failures when applicable.
- Use bounded retries.
- Preserve idempotency.
- Do not introduce long-running interactive transactions.

## 32. Optimistic Concurrency

Use version fields for concurrently editable resources.

Example:

```typescript
const result = await this.prisma.task.updateMany({
  where: {
    id: taskId,
    userId,
    version: expectedVersion,
  },
  data: {
    title: updatedTitle,
    version: {
      increment: 1,
    },
  },
});

if (result.count !== 1) {
  throw new ConflictException({
    code: 'TASK_VERSION_CONFLICT',
  });
}
```

The complete implementation must distinguish missing resources from stale versions without exposing unauthorized resource information.

Requirements:

- Prevent silent overwrites.
- Return HTTP 409 for stale updates.
- Refresh affected frontend queries.
- Roll back failed optimistic updates.
- Allow users to retry safely.
- Preserve task identity and historical data.

## 33. Database Migrations

Use Prisma Migrate.

Development commands:

```bash
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm exec prisma migrate status
```

Production migration command:

```bash
pnpm exec prisma migrate deploy
```

Rules:

- Commit migration files to Git.
- Review generated SQL.
- Use custom SQL migrations for PostgreSQL constraints not expressible through the selected Prisma version.
- Never run migrate dev against production.
- Never run migrate reset against production.
- Never use db push as the production migration strategy.
- Do not execute migrations on every API request.
- Do not execute migrations during every serverless cold start.
- Run production migrations through a controlled deployment workflow.
- Use backward-compatible schema changes where possible.
- Use expand-and-contract migrations for destructive changes.
- Document migration rollback and recovery procedures.
- Test migrations against an isolated environment before production.

## 34. Prisma Connection Management

Use a Neon-compatible pooled database connection for normal application traffic.

Use a direct connection for migrations and administrative operations where required.

Example environment variables:

```env
DATABASE_URL=
DIRECT_URL=
```

The exact connection and Prisma adapter configuration must match the selected stable Prisma version.

Rules:

- Reuse Prisma Client within warm serverless instances.
- Do not instantiate Prisma Client for every request.
- Do not disconnect Prisma Client after every request.
- Configure appropriate connection limits.
- Avoid exhausting PostgreSQL connections during concurrent serverless invocations.
- Keep Vercel compute regions close to the Neon database region.
- Monitor connection usage and query latency.
- Handle transient connection failures.
- Never expose database credentials to the frontend.

---

# PART VII — UPDATED SERVERLESS ARCHITECTURE

## 35. Production Architecture

```text
User Browser / Installed PWA
            |
            v
React Frontend on Vercel
            |
            v
NestJS REST API on Vercel
            |
            v
Prisma Client
            |
            v
Neon PostgreSQL
```

Additional services may be introduced during later implementation phases:

```text
Vercel Cron / Managed Scheduler
            |
            v
Authenticated NestJS Job Endpoint
            |
            v
PostgreSQL Job Records
            |
            v
Notification / Recurrence Processing
```

## 36. Serverless Backend Requirements

The NestJS application must be compatible with Vercel's supported Node.js deployment model.

Requirements:

- Use stateless request processing.
- Persist authoritative application state in PostgreSQL.
- Reuse initialized application instances where supported.
- Avoid reliance on persistent in-memory state.
- Avoid reliance on a continuously running Node.js process.
- Avoid reliance on local filesystem persistence.
- Avoid persistent background loops.
- Avoid persistent server-side timers.
- Avoid assuming that an instance remains alive after a request completes.
- Respect function execution limits.
- Respect request and response size limits.
- Handle cold starts.
- Support concurrent invocations.
- Make retry-sensitive operations idempotent.

Use the currently supported Vercel NestJS integration.

Do not create a custom serverless adapter unless required.

## 37. Local and Production Bootstrap

Support normal NestJS development execution locally.

Example:

```bash
cd backend
pnpm install
pnpm start:dev
```

Production execution must follow Vercel's supported deployment entry point.

Shared application configuration should be reusable across local development and Vercel deployment.

Do not duplicate:

- Validation configuration.
- Exception filters.
- CORS configuration.
- Authentication configuration.
- Logging configuration.
- Swagger configuration.

## 38. Serverless Focus Timer Strategy

The focus timer must not rely on an active server process.

Store:

- Session start time.
- Current session status.
- Last resumed time.
- Pause intervals.
- Accumulated active duration.
- Target duration.
- Completion time.

The frontend calculates the displayed timer using authoritative timestamps.

Requirements:

- Refreshing the browser must not reset the timer.
- Closing the browser must not reset persisted session state.
- Serverless instance termination must not affect the timer.
- Paused time must be excluded.
- Multiple devices must receive consistent session state.
- Finishing a session must create accurate time entries.
- Only one active or paused focus session is allowed per user.

Do not send an API request every second.

Use API requests for state transitions and periodic reconciliation.

## 39. Background Job Strategy

Replace the original continuously running BullMQ worker architecture with serverless-compatible background processing.

### Initial Strategy

Use:

- PostgreSQL durable job records.
- Authenticated job-processing endpoints.
- Vercel Cron where suitable.
- Bounded processing batches.
- Idempotent execution.

### Later Strategy

Introduce a managed durable delivery service such as Upstash QStash when required.

Possible use cases:

- Task reminders.
- Notification delivery.
- Recurrence generation.
- Large exports.
- Calendar synchronization.
- Account cleanup.
- Email delivery retries.

### Background Job Rules

- Jobs must be durable.
- Jobs must be idempotent.
- Jobs must have bounded retries.
- Jobs must use appropriate retry delays.
- Jobs must verify current resource state.
- Jobs must avoid duplicate delivery.
- Failed jobs must be observable.
- Jobs must support recovery after service interruptions.
- Jobs must have execution deadlines.
- Jobs must process bounded batches.
- Job claims must be concurrency-safe.
- Job processing must respect serverless execution limits.
- External side effects must use idempotency mechanisms where supported.

## 40. Transactional Outbox

For operations requiring reliable asynchronous processing, use a transactional outbox.

Example:

1. User schedules a task.
2. The task and time block are saved.
3. A reminder scheduling record is created in the same database transaction.
4. The transaction commits.
5. A scheduled processor claims the outbox record.
6. The processor schedules or delivers the notification.
7. The outbox record is marked as processed.

This prevents business data from being committed without its associated durable job record.

Use concurrency-safe job claiming, such as PostgreSQL row locking with SKIP LOCKED where appropriate.

Do not hold database transactions open while calling external services.

## 41. Scheduled Jobs

Potential scheduled operations:

- Generate recurring task occurrences.
- Process pending reminders.
- Retry failed notifications.
- Recover abandoned job claims.
- Clean expired authentication sessions.
- Clean expired idempotency records.
- Process account deletion requests.
- Perform maintenance operations.

Protect scheduled job endpoints.

Use:

- Dedicated secrets.
- Provider signature verification where applicable.
- Request validation.
- Idempotency.
- Structured logging.
- Rate limiting where appropriate.

Do not expose unauthenticated administrative job endpoints.

### Scheduling Limitations

Vercel Cron scheduling frequency and execution limits depend on the selected hosting plan.

Do not assume that a free hosting plan supports minute-level reminders.

Before implementing notifications:

- Verify current scheduling limits.
- Define required notification precision.
- Evaluate managed delayed-message delivery.
- Select an appropriate low-cost service.
- Document delivery limitations.

Core task management must remain functional without paid scheduling infrastructure.

## 42. Real-Time Synchronization

Do not depend on a persistent WebSocket server hosted inside Vercel Functions.

### MVP

Use:

- TanStack Query invalidation.
- Refetch on reconnect.
- Refetch on window focus.
- Appropriate polling.
- Optimistic concurrency.

### Version 1

Use:

- BroadcastChannel for synchronization between browser tabs.
- Managed real-time infrastructure if necessary.
- Version-based conflict handling.
- Active focus session reconciliation.

Potential managed real-time services:

- Ably.
- Pusher.
- Another compatible managed provider.

Evaluate these only when real-time synchronization requirements justify their cost.

SSE may be considered only after validating execution duration and reconnection requirements.

### Version 2

Preserve the original offline synchronization roadmap:

- Offline mutation queue.
- Local persistence.
- Conflict resolution.
- Background synchronization where supported.

PostgreSQL and the NestJS API remain authoritative.

## 43. Rate Limiting

In-memory rate limiting is insufficient for distributed serverless instances.

For production authentication endpoints, use a distributed rate-limiting mechanism.

Possible implementations:

- Upstash Redis.
- Vercel-supported firewall controls.
- Another shared rate-limiting service.

Requirements:

- Protect login.
- Protect registration.
- Protect password recovery.
- Protect email verification.
- Protect refresh endpoints.
- Protect public-facing integration endpoints.
- Prevent abusive automated requests.
- Avoid storing unnecessary sensitive information.

---

# PART VIII — VERCEL DEPLOYMENT

## 44. Deployment Strategy

Both applications must be deployed to Vercel.

Create two independent Vercel projects connected to the same Git repository.

### Frontend Vercel Project

| Setting | Value |
|---|---|
| Project Name | nazem-frontend |
| Root Directory | frontend |
| Framework | Vite |
| Install Command | pnpm install --frozen-lockfile |
| Build Command | pnpm build |
| Output Directory | dist |

### Backend Vercel Project

| Setting | Value |
|---|---|
| Project Name | nazem-backend |
| Root Directory | backend |
| Framework | NestJS |
| Runtime | Supported Node.js LTS |
| Install Command | pnpm install --frozen-lockfile |
| Build | Supported NestJS Vercel build configuration |
| Database | Neon PostgreSQL |

The exact backend deployment settings must be validated against the selected NestJS and Vercel versions during the foundation phase.

## 45. Independent Deployment

Requirements:

- Deploy frontend and backend independently.
- Configure root directories correctly.
- Use separate environment variables.
- Use separate build configurations.
- Use separate deployment logs.
- Use separate preview deployments.
- Skip unrelated builds where practical.
- Avoid deploying database migrations from frontend builds.

## 46. Domain Strategy

Proposed production domains:

```text
nazem.example.com
api.nazem.example.com
```

These are placeholders until the actual domain is selected.

Recommended browser communication:

```text
Frontend
    |
    | /api/v1/*
    v
Same-origin Vercel rewrite
    |
    v
Backend API
```

A same-origin API rewrite can simplify browser authentication and cookie behavior.

Validate:

- Authentication cookie forwarding.
- Set-Cookie response behavior.
- OAuth callback URLs.
- CSRF protection.
- CORS.
- Request forwarding.
- Error responses.
- Preview environment routing.

If direct cross-origin API requests are used, configure explicit CORS origins and credential handling.

Do not use wildcard CORS with credentials.

## 47. Frontend Routing

React Router routes must work when opened directly.

Example routes:

```text
/today
/day/2026-12-20
/inbox
/tasks
/calendar
/focus
/analytics
/settings
```

Configure Vercel SPA fallback routing.

Ensure API rewrites are evaluated before the SPA fallback.

Do not rewrite API errors to index.html.

## 48. Deployment Environments

Use:

- Local development.
- Vercel preview.
- Staging.
- Production.

Recommended Git mapping:

| Branch | Environment |
|---|---|
| feature/* | Preview |
| develop | Staging |
| main | Production |

Requirements:

- Isolate production credentials.
- Isolate database environments.
- Protect staging where appropriate.
- Validate preview deployment API routing.
- Do not allow preview deployments to modify production data.
- Configure environment-specific OAuth callbacks.
- Configure environment-specific email behavior.
- Configure environment-specific monitoring.

## 49. Backend Environment Variables

```env
NODE_ENV=development
PORT=4000

DATABASE_URL=
DIRECT_URL=

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=

WEB_APP_URL=http://localhost:5173
API_BASE_URL=http://localhost:4000

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

EMAIL_PROVIDER_API_KEY=

CRON_SECRET=

UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

QSTASH_TOKEN=
QSTASH_CURRENT_SIGNING_KEY=
QSTASH_NEXT_SIGNING_KEY=

VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=

SENTRY_DSN=
```

Optional variables must only be required when their corresponding feature is enabled.

Use the selected provider's documented variable names and configuration.

## 50. Frontend Environment Variables

```env
VITE_API_BASE_URL=/api/v1
VITE_APP_NAME=Nazem
VITE_APP_ENV=development
VITE_SENTRY_DSN=
```

Rules:

- All VITE-prefixed variables are considered publicly accessible.
- Never place database credentials in frontend environment variables.
- Never place JWT signing secrets in frontend environment variables.
- Never place private notification keys in frontend environment variables.
- Never place provider API secrets in frontend environment variables.

## 51. Environment Validation

- Validate backend environment variables during startup.
- Fail fast when required configuration is missing.
- Validate frontend configuration.
- Document every environment variable.
- Maintain separate .env.example files.
- Never commit actual .env files.
- Configure production secrets through Vercel.
- Rotate compromised credentials immediately.

## 52. Database Deployment Workflow

Recommended deployment process:

1. Create a pull request.
2. Run backend tests.
3. Run frontend tests.
4. Validate Prisma schema.
5. Validate database migrations.
6. Test migrations against an isolated database.
7. Build both affected applications.
8. Approve the pull request.
9. Apply approved production migrations through a controlled workflow.
10. Deploy compatible backend code.
11. Deploy compatible frontend code.
12. Run smoke tests.
13. Verify application health.
14. Monitor errors.

Coordinate Vercel automatic deployment with the migration workflow.

Do not allow production application deployment to race ahead of required incompatible database migrations.

Use backward-compatible migrations whenever possible.

## 53. Rollback Strategy

- Use Vercel deployment rollback for application code.
- Understand that rolling back application code does not automatically roll back database migrations.
- Maintain backward-compatible schema changes.
- Document migration recovery procedures.
- Avoid destructive migrations without a verified backup.
- Verify Neon restore capabilities and retention limits.
- Test recovery procedures before public production release.

---

# PART IX — UPDATED PROJECT RULES

## 54. Mandatory General Rules

All original project rules remain mandatory.

- SOLID.
- DRY.
- KISS.
- YAGNI.
- Separation of concerns.
- Feature-based architecture.
- Strict TypeScript.
- No unnecessary abstractions.
- No duplicated business logic.
- No unrelated changes.
- No undocumented workarounds.
- No incomplete implementations presented as finished.
- No claims of successful verification without executing checks.

## 55. File Size Rules

- Maximum authored source file size: 300 lines.
- Functions exceeding approximately 50 lines should be reviewed.
- Large services must be separated by responsibility.
- Large components must be separated by responsibility.
- Do not artificially split files into meaningless fragments.
- Generated files and lockfiles are exempt.
- Prisma schema organization may use supported multi-file schemas when justified.
- SQL migrations are exempt from the source-file limit when splitting would compromise migration integrity.

## 56. TypeScript Rules

Preserve all original TypeScript rules.

- Strict mode is mandatory.
- Do not use any in authored application code.
- Use unknown for untrusted values.
- Validate and narrow unknown values.
- Avoid unsafe type assertions.
- Avoid unnecessary non-null assertions.
- Avoid @ts-ignore.
- Use explicit return types for public functions.
- Prefer discriminated unions.
- Avoid duplicated domain types.
- Do not expose Prisma-generated persistence types as public API contracts.

## 57. Prisma Repository Rules

- Controllers must not execute Prisma queries.
- Application services must not bypass repository boundaries unnecessarily.
- Repositories own persistence operations.
- Private resource queries must require user scope.
- Use explicit select and include clauses.
- Avoid fetching unnecessary sensitive fields.
- Avoid unrestricted generic filters.
- Avoid exposing raw database queries to controllers.
- Avoid duplicated database logic.
- Support transaction clients where required.
- Avoid N+1 query patterns.
- Use bulk operations where appropriate.
- Do not introduce a universal repository abstraction without demonstrated need.

### Raw SQL Rules

Raw SQL may be used when Prisma cannot express a required operation efficiently or safely.

Examples:

- Advanced analytics.
- PostgreSQL-specific constraints.
- Concurrency-safe job claiming.
- Specialized performance queries.

Requirements:

- Use parameterized queries.
- Never concatenate untrusted values into SQL.
- Document why raw SQL is necessary.
- Enforce user ownership.
- Add integration tests.
- Review query performance.
- Avoid unsafe raw query APIs.

## 58. PostgreSQL Security Rules

Replace MongoDB-specific security requirements with PostgreSQL requirements.

- Prevent SQL injection.
- Prevent mass assignment.
- Validate UUID identifiers.
- Validate referenced resources.
- Enforce foreign key integrity.
- Enforce ownership.
- Use least-privilege database roles.
- Separate migration credentials from runtime credentials where practical.
- Never expose database connection strings.
- Use encrypted database connections.
- Protect production database access.
- Audit sensitive administrative operations.
- Use controlled database migrations.
- Maintain backup and recovery procedures.

All original authentication, session, CSRF, CORS, password hashing, token rotation, XSS prevention, and authorization rules remain mandatory.

## 59. Serverless Coding Rules

- Do not store authoritative state in memory.
- Do not rely on persistent process state.
- Do not rely on local filesystem persistence.
- Do not use persistent timers for business operations.
- Do not start infinite background loops.
- Do not create persistent queue consumers inside request handlers.
- Do not assume requests execute sequentially.
- Do not assume only one server instance exists.
- Do not depend on work continuing after the response unless using a supported durable mechanism.
- Use transactions for atomic operations.
- Use idempotency for retry-sensitive operations.
- Use bounded execution.
- Use structured logging.
- Handle cold starts.
- Handle concurrent invocations.
- Handle transient database failures.

## 60. Documentation Rules

Update all existing documentation to reflect:

- PostgreSQL instead of MongoDB.
- Prisma instead of Mongoose.
- Neon instead of MongoDB Atlas.
- frontend/ instead of apps/web/.
- backend/ instead of apps/api/.
- Independent application builds.
- Independent Vercel deployments.
- Serverless execution requirements.
- Serverless-compatible background processing.
- Relational database constraints.
- Prisma migrations.
- Connection pooling.
- Database environment isolation.

---

# PART X — DEVELOPMENT WORKFLOW

## 61. Local Development

Frontend:

```bash
cd frontend
pnpm install
pnpm dev
```

Backend:

```bash
cd backend
pnpm install
pnpm exec prisma generate
pnpm start:dev
```

Database migration:

```bash
cd backend
pnpm exec prisma migrate dev
```

Optional local PostgreSQL:

```bash
docker compose -f infrastructure/docker-compose.yml up -d
```

Docker is optional when using an isolated Neon development database.

Docker is not required for production deployment.

## 62. Root Convenience Commands

The root package.json should provide documented convenience commands.

```bash
pnpm setup
pnpm dev
pnpm dev:frontend
pnpm dev:backend

pnpm build
pnpm lint
pnpm lint:fix
pnpm format
pnpm format:check
pnpm typecheck

pnpm test
pnpm test:unit
pnpm test:integration
pnpm test:e2e

pnpm db:generate
pnpm db:migrate
pnpm db:status
```

These scripts must delegate to the appropriate independent application.

Use a cross-platform command runner where required.

Do not assume that every developer uses Linux.

Windows and PowerShell development must be supported.

## 63. Git Workflow

Preserve the existing branch strategy:

```text
main
develop
feature/NAZ-001-project-foundation
feature/NAZ-002-authentication
fix/NAZ-003-timeline-overlap
refactor/NAZ-004-task-repository
```

Preserve:

- Conventional Commits.
- Dedicated feature branches.
- Pull requests.
- CI verification.
- Focused changes.
- Documentation updates.
- Definition of Done.

## 64. CI/CD Requirements

### Backend CI

- Install dependencies.
- Validate formatting.
- Run ESLint.
- Run TypeScript checks.
- Generate Prisma Client.
- Validate Prisma schema.
- Validate migrations.
- Run unit tests.
- Run PostgreSQL integration tests.
- Run backend E2E tests.
- Build NestJS.
- Perform dependency security checks.

### Frontend CI

- Install dependencies.
- Validate formatting.
- Run ESLint.
- Run TypeScript checks.
- Validate API contracts.
- Run unit tests.
- Run component tests.
- Run critical Playwright tests.
- Build React application.
- Perform dependency security checks.

### Deployment CI

- Validate environment configuration.
- Apply approved migrations.
- Deploy affected applications.
- Run smoke tests.
- Verify health endpoints.
- Monitor deployment errors.

---

# PART XI — UPDATED TESTING STRATEGY

## 65. Database Testing

Replace MongoDB integration tests with PostgreSQL integration tests.

Use:

- Isolated local PostgreSQL.
- Testcontainers where appropriate.
- Dedicated test databases.
- Isolated Neon test environments when justified.

Test:

- Foreign key constraints.
- Unique constraints.
- Partial unique indexes.
- User ownership.
- Composite foreign keys.
- Database transactions.
- Transaction rollback.
- Concurrent updates.
- Recurrence uniqueness.
- Active focus session uniqueness.
- Idempotent operations.
- Database migrations.
- Deletion policies.
- Historical data preservation.
- Analytical query correctness.
- Timezone handling.

## 66. Serverless Testing

Add tests for:

- Concurrent API requests.
- Duplicate job delivery.
- Job retries.
- Interrupted job execution.
- Cold-start behavior.
- Expired job claims.
- Database connection reuse.
- Serverless execution limits.
- Authentication across Vercel deployments.
- Cookie forwarding.
- Preview environment isolation.
- Application rollback compatibility.
- Focus timer persistence without a running server.

All original unit, integration, E2E, accessibility, and business-rule tests remain mandatory.

## 67. Performance Testing

Preserve the original performance targets.

Add measurement of:

- Neon database query latency.
- Database connection usage.
- Vercel cold-start latency.
- Warm invocation latency.
- Serverless invocation duration.
- Database connection establishment time.
- API response latency.
- Frontend bundle size.
- Cross-region network latency.
- Background job processing duration.

Document:

- Test region.
- Database region.
- Hosting plan.
- Dataset size.
- Concurrent users.
- Cold or warm execution state.
- Network conditions.

Do not claim performance targets are achieved until measured.

---

# PART XII — UPDATED IMPLEMENTATION ROADMAP

## 68. Phase 00 — Requirements and Documentation

Preserve all original Phase 00 tasks.

Additionally:

- Update the Arabic product name to نظم.
- Document PostgreSQL architecture.
- Document Prisma conventions.
- Document Neon database environments.
- Document serverless execution requirements.
- Document independent frontend and backend deployment.
- Document API contract generation.
- Record architecture decision records.
- Validate Vercel hosting limitations.
- Identify background processing requirements.

## 69. Phase 01 — Project Foundation

Replace the original MongoDB and monorepo initialization tasks with:

- Initialize the Nazem Git repository.
- Create backend/ directory.
- Create frontend/ directory.
- Initialize NestJS inside backend/.
- Initialize React and Vite inside frontend/.
- Configure independent pnpm dependencies.
- Configure independent lockfiles.
- Configure strict TypeScript.
- Configure ESLint.
- Configure Prettier.
- Configure Prisma.
- Create Neon development database.
- Configure pooled database connectivity.
- Configure migration connectivity.
- Create initial Prisma migration.
- Configure optional local PostgreSQL.
- Configure environment validation.
- Configure global exception handling.
- Configure structured logging.
- Configure Swagger.
- Configure health endpoints.
- Configure OpenAPI generation.
- Configure automated tests.
- Configure GitHub Actions.
- Create frontend Vercel project.
- Create backend Vercel project.
- Validate independent preview deployments.
- Validate database connectivity from Vercel.
- Validate serverless NestJS execution.

### Acceptance Criteria

- Frontend runs locally.
- Backend runs locally.
- PostgreSQL connection works.
- Prisma Client generation works.
- Prisma migrations work.
- Health endpoints work.
- Swagger is available.
- Frontend builds independently.
- Backend builds independently.
- Both applications deploy successfully to Vercel.
- Backend can access Neon.
- Linting passes.
- Type checking passes.
- Initial tests pass.
- CI pipeline works.

## 70. Phase 02 — Authentication and Preferences

Preserve all original Phase 02 tasks.

Additionally:

- Implement relational user models.
- Implement relational session models.
- Implement unique normalized email constraints.
- Implement PostgreSQL-backed refresh token rotation.
- Implement distributed production rate limiting.
- Validate Vercel authentication cookies.
- Validate same-origin API forwarding or approved CORS strategy.
- Validate OAuth callback URLs.
- Validate user isolation.

## 71. Phase 03 — Task Management

Preserve all original Phase 03 tasks.

Replace Mongoose implementation tasks with:

- Prisma task models.
- Relational space models.
- Relational project models.
- Relational category models.
- Relational tag models.
- Task tag join tables.
- Checklist item models.
- User-scoped repositories.
- Foreign key constraints.
- Ownership-compatible relationships.
- Database migration tests.

All original task management acceptance criteria remain unchanged.

## 72. Phase 04 — Daily Timeline

Preserve all original Phase 04 tasks.

Additionally:

- Implement relational time block models.
- Implement PostgreSQL interval queries.
- Implement database time-range constraints.
- Implement date-only all-day blocks.
- Implement optimistic concurrency.
- Validate cross-midnight queries.
- Validate daylight-saving transitions.
- Validate concurrent scheduling updates.
- Validate serverless timeline API performance.

Milestone: First usable Nazem MVP.

## 73. Phase 05 — Calendar and Recurrence

Preserve all original Phase 05 tasks.

Additionally:

- Implement recurrence rule tables.
- Implement recurrence exception tables.
- Implement partial unique occurrence indexes.
- Implement bounded recurrence materialization.
- Implement idempotent generation.
- Implement on-demand generation.
- Implement scheduled generation only where required.
- Validate concurrent recurrence generation.
- Implement routine application through PostgreSQL transactions.

## 74. Phase 06 — Focus and Time Tracking

Preserve all original Phase 06 tasks.

Additionally:

- Implement focus session tables.
- Implement focus session interval tables.
- Implement partial unique active-session index.
- Implement transactional state transitions.
- Implement timestamp-based timer state.
- Implement serverless-compatible timer reconciliation.
- Implement idempotent focus completion.
- Validate concurrent focus session requests.
- Validate accurate time-entry creation.

## 75. Phase 07 — Notifications and Synchronization

Preserve the original notification and synchronization business requirements.

Replace persistent BullMQ worker requirements with:

- Implement durable reminder records.
- Implement transactional outbox where required.
- Implement protected job-processing endpoints.
- Configure Vercel Cron where suitable.
- Evaluate managed delayed-message delivery.
- Implement browser push.
- Implement notification preferences.
- Implement quiet hours.
- Implement reminder invalidation.
- Implement idempotent delivery.
- Implement retry policies.
- Implement same-browser synchronization.
- Implement polling or managed real-time synchronization.
- Implement job monitoring.
- Validate scheduling precision.

All original notification acceptance criteria remain applicable, subject to documented best-effort delivery limitations.

## 76. Phase 08 — Analytics and Exports

Preserve all original Phase 08 tasks.

Additionally:

- Implement PostgreSQL aggregation queries.
- Implement efficient date-range filtering.
- Implement timezone-aware interval aggregation.
- Validate overlap calculations.
- Validate user-scoped reports.
- Evaluate query performance using EXPLAIN ANALYZE.
- Implement bounded export processing.
- Use serverless-compatible asynchronous export generation when required.

## 77. Phase 09 — Production Readiness

Preserve all original Phase 09 tasks.

Additionally:

- Finalize Vercel frontend deployment.
- Finalize Vercel backend deployment.
- Finalize Neon production database.
- Configure production environment variables.
- Configure production migration workflow.
- Configure database connection pooling.
- Configure production domains.
- Configure SPA routing.
- Configure API routing.
- Validate authentication cookies.
- Configure monitoring.
- Validate cold-start performance.
- Validate scheduled operation limitations.
- Validate backup and restoration.
- Validate application rollback.
- Verify database migration compatibility.
- Document hosting plan limitations.
- Complete production smoke tests.

Milestone: Nazem Production V1.

## 78. Phase 10 — Future Enhancements

Preserve all original future enhancements:

- Google Calendar integration.
- External calendar synchronization.
- Habit tracking.
- Offline editing.
- Offline synchronization.
- AI scheduling.
- Natural-language task creation.
- Advanced analytics.
- Attachments.
- Native mobile applications.
- Public SaaS release.

Every future feature must remain compatible with the approved architecture or receive an explicit architecture decision before introducing additional infrastructure.

---

# PART XIII — UPDATED BACKLOG REQUIREMENTS

## 79. Existing Ticket Preservation

Preserve all original tickets from NAZ-001 through NAZ-045.

Update affected ticket descriptions and acceptance criteria.

Required title updates:

| Ticket | Updated Title |
|---|---|
| NAZ-003 | Initialize independent frontend and backend project structure |
| NAZ-004 | Initialize serverless-compatible NestJS application |
| NAZ-005 | Initialize React and Vite application |
| NAZ-006 | Configure Neon PostgreSQL and Prisma |
| NAZ-007 | Configure CI/CD and Vercel preview deployments |
| NAZ-019 | Implement relational time-block persistence |
| NAZ-036 | Implement serverless-compatible background processing |
| NAZ-039 | Implement serverless-compatible device synchronization |
| NAZ-045 | Deploy Nazem production applications to Vercel |

## 80. Additional Proposed Tickets

| Ticket | Title | Priority |
|---|---|---|
| NAZ-046 | Configure Prisma migration workflow | P0 |
| NAZ-047 | Configure Neon database environments | P0 |
| NAZ-048 | Configure independent Vercel projects | P0 |
| NAZ-049 | Validate serverless NestJS deployment | P0 |
| NAZ-050 | Implement OpenAPI contract generation | P0 |
| NAZ-051 | Implement database ownership constraints | P0 |
| NAZ-052 | Implement distributed authentication rate limiting | P0 |
| NAZ-053 | Validate production authentication cookies | P0 |
| NAZ-054 | Implement durable job outbox | P1 |
| NAZ-055 | Implement protected scheduled job endpoints | P1 |
| NAZ-056 | Validate Neon connection pooling | P0 |
| NAZ-057 | Implement controlled production database migrations | P0 |
| NAZ-058 | Validate backup and restoration procedures | P0 |
| NAZ-059 | Validate application and database rollback strategy | P0 |
| NAZ-060 | Validate preview deployment database isolation | P0 |

These are proposed backlog entries, not created Jira tickets.

---

# PART XIV — UPDATED INFRASTRUCTURE AND COST STRATEGY

## 81. Recommended Infrastructure

| Component | Provider |
|---|---|
| Frontend | Vercel |
| Backend | Vercel |
| PostgreSQL Database | Neon |
| Source Control | GitHub |
| CI/CD | GitHub Actions |
| Optional Redis | Upstash |
| Optional Durable Jobs | Upstash QStash |
| Optional Real-Time Service | Managed provider |
| Transactional Email | Low-cost email provider |
| Monitoring | Sentry |
| Future Object Storage | Cloudflare R2 |

## 82. Infrastructure Principles

- Start with the lowest-cost suitable infrastructure.
- Use free tiers when they satisfy technical and usage requirements.
- Verify current provider limits before deployment.
- Avoid purchasing unnecessary services.
- Avoid dedicated VPS infrastructure for the initial architecture.
- Avoid persistent worker infrastructure during the MVP.
- Introduce managed services only when required.
- Monitor database usage.
- Monitor function invocations.
- Monitor compute consumption.
- Monitor bandwidth.
- Monitor notification delivery costs.
- Document infrastructure limitations.

Do not promise zero hosting costs.

Public or commercial usage may require different hosting plans from personal usage.

## 83. Backup and Recovery

Preserve all original backup requirements.

Additionally:

- Verify Neon point-in-time restore capabilities.
- Verify available backup retention.
- Define database recovery objectives.
- Test restoring an isolated database.
- Protect production database credentials.
- Document application rollback separately from database recovery.
- Document data export procedures.
- Document migration recovery procedures.

---

# PART XV — UPDATED AI CODING AGENT RULES

## 84. Mandatory Architecture Awareness

Before implementing any feature, AI coding agents must understand that:

- The application name is Nazem.
- The Arabic name is نظم.
- The frontend is React.
- The backend is NestJS.
- The database is PostgreSQL.
- The database provider is Neon.
- The ORM is Prisma.
- The frontend directory is frontend/.
- The backend directory is backend/.
- Both applications deploy independently to Vercel.
- The production backend uses serverless-compatible execution.

## 85. Prohibited Architectural Changes

AI coding agents must not introduce the following without explicit approval:

- MongoDB.
- Mongoose.
- MongoDB Atlas.
- apps/api directory structure.
- apps/web directory structure.
- Mandatory Turborepo orchestration.
- Microservices.
- Kubernetes.
- Persistent backend workers hosted inside Vercel Functions.
- Persistent WebSocket servers hosted inside Vercel Functions.
- Persistent in-memory business state.
- Uncontrolled production database migrations.
- Unnecessary managed infrastructure.

## 86. Required Agent Verification

Before marking a task complete, verify the relevant:

- Business rules.
- Prisma models.
- Database migrations.
- Foreign key constraints.
- Ownership rules.
- API contracts.
- Frontend implementation.
- Serverless compatibility.
- Unit tests.
- Integration tests.
- E2E tests.
- Linting.
- Type checking.
- Production builds.
- Documentation.

Report:

- Implemented functionality.
- Changed files.
- Architectural decisions.
- Database changes.
- API changes.
- Security considerations.
- Tests added.
- Commands executed.
- Verification results.
- Remaining limitations.
- Deployment considerations.
- Recommended next steps.

Do not claim that a command passed unless it was executed successfully.

---

# PART XVI — FINAL ARCHITECTURE DECISIONS

## 87. Approved Decisions

- English product name: Nazem.
- Arabic product name: نظم.
- Product architecture: Modular monolith.
- Repository: Single Git repository.
- Frontend directory: frontend/.
- Backend directory: backend/.
- Frontend framework: React.
- Frontend build tool: Vite.
- Backend framework: NestJS.
- Programming language: TypeScript.
- Database: PostgreSQL.
- Database provider: Neon.
- ORM: Prisma.
- Database identifiers: UUID.
- API architecture: Versioned REST.
- API contracts: OpenAPI-generated TypeScript contracts.
- Frontend hosting: Vercel.
- Backend hosting: Vercel.
- Production backend execution: Serverless-compatible.
- Core experience: Daily timeline.
- Scheduling model: Separate time blocks.
- Time tracking model: Separate time entries.
- Focus sessions: Timestamp-based persistent state.
- Recurrence: Bounded rule-based generation.
- Overlapping scheduled tasks: Allowed with warnings.
- Authentication: Email/password and Google OAuth.
- Themes: Light, dark, and system.
- Languages: English and Arabic.
- Server state: TanStack Query.
- Client state: Zustand.
- TypeScript: Strict mode.
- Maximum authored source file size: 300 lines.
- Database ownership: Mandatory user-scoped queries.
- Database migrations: Prisma Migrate.
- Background processing: Serverless-compatible durable jobs.
- Real-time synchronization: Polling or managed infrastructure.
- Offline editing: Future release.
- AI scheduling: Future release.
- Infrastructure strategy: Low-cost managed services.

## 88. Open Technical Decisions

Preserve all original open technical decisions that remain applicable.

Additionally validate:

- Exact Prisma version.
- Exact Neon connection configuration.
- Exact NestJS Vercel deployment configuration.
- Database region.
- Vercel execution region.
- Production domain.
- Authentication cookie strategy.
- Production migration orchestration.
- Preview database isolation.
- Distributed rate-limiting provider.
- Scheduled notification precision.
- Managed delayed-job provider.
- Managed real-time provider.
- PostgreSQL Row-Level Security adoption.
- Backup retention.
- Production hosting plan requirements.

## 89. Final Implementation Directive

The existing Nazem Master Implementation Plan must be updated to incorporate every requirement in this architecture update.

Preserve the original 120-section master plan and its level of detail.

Do not replace the complete business specification with this architecture update alone.

Do not remove existing product functionality because of the database or hosting changes.

Where an original technical implementation is incompatible with PostgreSQL, Neon, Prisma, or Vercel, replace the implementation strategy while preserving the business requirement.

The final PLAN.md must remain the authoritative project specification.

Begin implementation with Phase 00.

Complete documentation and architecture decisions before implementing business features.

Implement incrementally, one phase and one feature at a time.

Prioritize the daily timeline experience.

Maintain strict project conventions.

Maintain security and user isolation.

Avoid unnecessary complexity.

Verify every completed implementation.

The ultimate objective is to build Nazem (نظم) as a reliable, visually polished, secure, extensible, and maintainable personal productivity platform powered by React, NestJS, PostgreSQL, Neon, Prisma, and Vercel.

---

End of Nazem Architecture Update.