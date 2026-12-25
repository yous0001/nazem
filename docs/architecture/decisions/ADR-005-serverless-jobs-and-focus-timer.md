# ADR-005: Serverless-Compatible Jobs and Timestamp-Based Focus Timer

- **Status**: Accepted
- **Date**: 2026-12-25

## Context
Vercel Functions do not run persistent background workers, BullMQ consumers, WebSocket servers, or long-lived server-side timers.

## Decision
- **Background jobs**: Use PostgreSQL `job_outbox` with transactional writes, concurrency-safe claiming (`SKIP LOCKED`), and authenticated, idempotent job endpoints invoked by Vercel Cron (or Upstash QStash when higher precision is needed).
- **Focus timer**: Persist session timestamps and `focus_session_intervals` in PostgreSQL. Frontend computes elapsed time locally without 1-second polling.
- **Sync**: MVP uses TanStack Query invalidation, focus/reconnect refetch, and polling; later adds BroadcastChannel and optional managed real-time service.

## Consequences
- Core task management works without paid worker infrastructure.
- Notification delivery precision depends on the chosen scheduler plan and must be documented honestly.
