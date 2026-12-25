# Nazem (نظم)

Personal productivity and time management platform built as a responsive web application and PWA, inspired by Structured and Linear.

- **English Name**: Nazem
- **Arabic Name**: نظم
- **Languages**: English (LTR) & Arabic (RTL)
- **Architecture**: Modular monolith in a single repository with independent `frontend/` and `backend/` applications

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, TypeScript, React Router, Tailwind CSS, shadcn/ui, Lucide React |
| Frontend State | TanStack Query (server), Zustand (client), React Hook Form + Zod |
| Backend | NestJS, TypeScript, class-validator, Swagger/OpenAPI, Pino |
| Database | PostgreSQL on Neon with Prisma ORM |
| Auth | JWT + Refresh Tokens (Argon2id hashing), Google OAuth |
| Testing | Jest + Supertest (backend), Vitest + RTL (frontend), Playwright (E2E) |
| Hosting | Vercel (two independent projects: `nazem-frontend` and `nazem-backend`) |
| Package Manager | pnpm |

## Repository Structure

```text
nazem/
├── backend/                # Independent NestJS REST API (Phase 01+)
├── frontend/               # Independent React + Vite PWA (Phase 01+)
├── docs/
│   ├── business/           # PRD, business rules, user flows
│   ├── architecture/       # Architecture, database, API, and ADRs
│   ├── rules/              # General, backend, frontend, db, security, testing, git
│   ├── design/             # Design system and UI/UX guidelines
│   ├── features/           # Feature-specific specifications
│   └── deployment/         # Deployment, Vercel, Neon, environment variables
├── infrastructure/         # Optional local PostgreSQL docker-compose (Phase 01+)
├── scripts/                # Cross-platform utility scripts (Phase 01+)
├── .github/workflows/      # CI/CD workflows (Phase 01+)
├── AGENTS.md               # AI coding agent instructions
├── plan.md                 # Master product & architecture specification
├── CHANGELOG.md            # Version history
└── README.md
```

## Documentation Index

- **Business**: [PRD](./docs/business/PRD.md) · [Business Rules](./docs/business/BUSINESS_RULES.md) · [User Flows](./docs/business/USER_FLOWS.md)
- **Architecture**: [Architecture](./docs/architecture/ARCHITECTURE.md) · [Database](./docs/architecture/DATABASE.md) · [API](./docs/architecture/API.md) · [ADRs](./docs/architecture/decisions/README.md)
- **Rules**: [General](./docs/rules/general.md) · [Backend](./docs/rules/backend.md) · [Frontend](./docs/rules/frontend.md) · [Database](./docs/rules/database.md) · [Security](./docs/rules/security.md) · [Testing](./docs/rules/testing.md) · [Git](./docs/rules/git.md)
- **Design**: [Design System](./docs/design/DESIGN_SYSTEM.md) · [UI/UX](./docs/design/UI_UX.md)
- **Deployment**: [Deployment](./docs/deployment/DEPLOYMENT.md) · [Vercel](./docs/deployment/VERCEL.md) · [Neon](./docs/deployment/NEON.md) · [Environment Variables](./docs/deployment/ENVIRONMENT_VARIABLES.md)

## Current Status

- **Phase 00 — Requirements and Documentation**: Complete (documentation, rules, ADRs, and deployment guides initialized).
- **Next**: Phase 01 — Project Foundation (`backend/`, `frontend/`, Prisma + Neon, CI/CD, Vercel projects).
