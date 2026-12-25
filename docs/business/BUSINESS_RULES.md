# Business Rules — Nazem (نظم)

## 1. Branding & Identity

- Use **Nazem** in English and **نظم** in Arabic across all UI, metadata, PWA manifest, onboarding, and docs.
- Do not use **ناظم**.
- Use `nazem` for repo names, package names, and technical identifiers.

## 2. Domain Separation

- **Tasks** represent what needs to be done.
- **Time Blocks** represent when the user plans to do it.
- **Time Entries** represent when the user actually worked on it.
- **Focus Sessions** represent the lifecycle of a focused work timer.
- These four entities must remain separate relational tables.

## 3. Tasks & Checklists

- Task statuses: `PENDING`, `IN_PROGRESS`, `COMPLETED`, `SKIPPED`.
- Task priorities: `LOW`, `MEDIUM`, `HIGH`, `URGENT`.
- Deadline kinds: `DATE` (date-only `YYYY-MM-DD`) or `DATETIME` (ISO 8601 absolute timestamp).
- Checklist items belong strictly to the task aggregate; they are **not** independently schedulable tasks.
- Removing a category or archiving a project must preserve associated tasks.
- Removing a tag deletes only its `task_tags` join rows.
- Removing a time block must not delete its task.

## 4. Time Blocks & Scheduling

- Kinds: `TIMED` (requires `startAt`, `endAt`, with `endAt > startAt`; `localDate` must be null) and `ALL_DAY` (requires `localDate`; `startAt` and `endAt` must be null).
- Overlapping scheduled time blocks **are allowed** with visual/UX warnings; never block them with a DB exclusion constraint.
- Concurrent edits use optimistic concurrency via `version` (stale writes return HTTP `409`).

## 5. Time Entries & Focus Sessions

- Actual time entries require `endAt > startAt` and preserve historical records.
- Overlapping actual time entries produce warnings rather than hard blocks.
- Only **one** `ACTIVE` or `PAUSED` focus session is allowed per user at a time (enforced via PostgreSQL partial unique index).
- Focus timers are timestamp-based (`focus_session_intervals` + session timestamps), never reliant on running server timers or 1-second API polling.
- Completing a focus session is idempotent and atomically creates its time entry.

## 6. Recurrence

- Use RRule-compatible definitions stored with the user's recurrence timezone.
- Preserve intended local time across DST transitions.
- Materialize occurrences within a bounded window (initially 90 days) and extend on demand when navigating beyond it.
- Support editing: this occurrence only, future occurrences, or all occurrences.
- Preserve deleted occurrence exceptions and historical completed tasks.
- Prevent duplicate occurrences via partial unique index on `(user_id, recurrence_rule_id, occurrence_key)`.

## 7. Ownership & Isolation

- Every private resource belongs to one user and all queries must scope by authenticated `userId`.
- Client-supplied `userId` values are never trusted.
- All cross-entity references (space, project, category, tag, task, time block, focus session) must belong to the same user.

## 8. Timezone & Date Rules

- Absolute timestamps are stored as `timestamptz` and serialized as ISO 8601 strings.
- Date-only values are stored as PostgreSQL `date` and serialized as `YYYY-MM-DD` without timezone shifting.
- Wake-up time and bedtime use local `HH:mm`.
- Changing display timezone preserves absolute timestamps of timed blocks, intended local time of recurrences, and calendar dates of all-day blocks.
