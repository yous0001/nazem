# User Flows — Nazem (نظم)

## 1. Onboarding & Preferences
1. User registers with email/password or signs in with Google OAuth.
2. Backend creates `users` row, initial `user_preferences` row, and `sessions` row.
3. User confirms language (`en` / `ar`), timezone (e.g., `Africa/Cairo`), theme (`light` / `dark` / `system`), time format, first day of week, wake-up time, and bedtime.
4. App redirects to `/today`.

## 2. Capture & Organize Tasks
1. User adds a task from `/inbox`, `/tasks`, or quick-add.
2. Task is assigned to a space and optionally a project, category, tags, priority, estimated duration, deadline, and checklist items.
3. User searches or filters tasks by text, space, project, category, tag, status, priority, or date range.

## 3. Daily Timeline Planning (`/today`, `/day/YYYY-MM-DD`)
1. User views scheduled `TIMED` and `ALL_DAY` blocks alongside unscheduled tasks.
2. User drags a task onto the timeline (creates a `TimeBlock`) or drags/resizes an existing block (updates `TimeBlock` with optimistic concurrency `version`).
3. If blocks overlap, UI displays a non-blocking overlap warning.
4. On HTTP `409` conflict, UI rolls back optimistic state, refreshes affected queries, and lets the user retry safely.

## 4. Recurring Tasks & Routines
1. User creates a recurring task with an RRule and timezone.
2. System materializes occurrences within the 90-day window idempotently.
3. When editing an occurrence, user chooses **this occurrence**, **future occurrences**, or **all occurrences**.
4. Deleting one occurrence creates a `recurrence_exceptions` entry while keeping historical completed tasks intact.

## 5. Focus Session Lifecycle (`/focus`)
1. User starts a focus session linked to a task (and optionally a time block).
2. Backend verifies no other `ACTIVE`/`PAUSED` session exists for the user, creates `focus_sessions` + initial `focus_session_intervals` row in a transaction.
3. Frontend computes elapsed/remaining time locally from authoritative timestamps (no per-second API calls).
4. Refreshing or switching devices fetches the same authoritative session state.
5. Pause/resume closes or opens intervals transactionally.
6. Completing the session transitions status to `COMPLETED` and atomically writes the corresponding `time_entries` record (idempotently).

## 6. Notifications & Reminders
1. User sets a reminder on a task or scheduled block.
2. Backend persists task/block and reminder job outbox record in the same transaction.
3. Scheduled processor claims due records safely, respects quiet hours and preferences, and delivers in-app / browser push notifications idempotently.

## 7. Analytics & Exports (`/analytics`)
1. User selects a date range and optional space/project/category filters.
2. Backend runs timezone-aware PostgreSQL aggregations splitting intervals across reporting dates.
3. UI renders planned vs actual charts (Recharts) and overlap warnings.
4. User triggers bounded data export (async/serverless-compatible when large).
