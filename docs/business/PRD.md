# Product Requirements Document (PRD) — Nazem (نظم)

## 1. Overview

- **Product Name**: Nazem (English) / نظم (Arabic)
- **Rule**: Never use ناظم as the Arabic product name.
- **Technical Identifier**: `nazem`
- **Category**: Personal productivity and time management platform
- **Platform**: Responsive Web Application and PWA
- **Inspiration**: Structured (visual daily timeline) + Linear (speed, clarity, keyboard-first UX)
- **Audience**: Personal use initially; architected for future public SaaS release
- **Languages**: English (LTR) and Arabic (RTL)

## 2. Core Problem & Value Proposition

People struggle to bridge *what* they need to do (task lists) with *when* they will actually do it (calendars), and *how long* it really took (time tracking). Nazem unites task management, daily time-blocking, timestamp-based focus sessions, recurrence, and analytics in a fast, calm, bilingual interface.

## 3. Core Domain Entities

1. **Task**: What needs to be done (title, description, status, priority, estimated duration, deadline, space/project/category/tags, checklist items).
2. **Time Block**: When the user plans to work on a task (`TIMED` or `ALL_DAY`).
3. **Time Entry**: When the user actually worked (historical tracked time).
4. **Focus Session**: Lifecycle of a timer or focused work session (`ACTIVE`, `PAUSED`, `COMPLETED`, `CANCELLED`).

## 4. Key Capabilities by Phase

| Phase | Scope | Milestone |
|---|---|---|
| Phase 00 | Requirements, architecture, rules, ADRs, deployment docs | Documentation ready |
| Phase 01 | `backend/`, `frontend/`, Prisma + Neon, CI/CD, Vercel setup | Foundation ready |
| Phase 02 | Email/password & Google OAuth, sessions, preferences, RTL/LTR, themes | Auth & settings |
| Phase 03 | Spaces, projects, categories, tags, tasks, checklist items, search/filter | Task management |
| Phase 04 | Daily timeline, timed & all-day blocks, drag-and-drop, optimistic concurrency | **First usable MVP** |
| Phase 05 | Calendar views, RRule recurrence, exceptions, routine templates | Recurrence & calendar |
| Phase 06 | Focus timer (timestamp-based), pause/resume, actual time entries | Focus & tracking |
| Phase 07 | Reminders, durable outbox, notifications, quiet hours, sync | Notifications & sync |
| Phase 08 | Timezone-aware analytics, planned vs actual, bounded exports | Analytics & exports |
| Phase 09 | Production hardening, domains, backups, rollback validation, smoke tests | **Production V1** |
| Phase 10 | Google Calendar sync, habits, offline editing, AI scheduling, attachments, mobile, SaaS | Future enhancements |

## 5. Non-Functional Requirements

- **Security**: Strict per-user isolation, Argon2id password hashing, rotated refresh tokens, distributed auth rate limiting, parameterized SQL, CSRF/CORS protection.
- **Reliability**: Stateless serverless execution, idempotent mutations/jobs, transactional state changes, optimistic concurrency.
- **Performance**: Measure Neon query latency, Vercel cold/warm starts, API latency, and bundle size before claiming targets are met.
- **Accessibility & Localization**: Full English (LTR) and Arabic (RTL) support, light/dark/system themes, keyboard navigation, accessible contrast and semantics.
- **Cost Discipline**: Start with low-cost managed tiers (Vercel + Neon); introduce Redis, QStash, R2, or real-time services only when justified.
