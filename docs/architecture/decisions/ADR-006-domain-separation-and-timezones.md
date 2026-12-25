# ADR-006: Domain Separation, Allowed Overlaps, and Timezone Strategy

- **Status**: Accepted
- **Date**: 2026-12-25

## Context
Productivity apps frequently break when mixing tasks, planned blocks, actual time entries, and focus state into one table, or when mishandling DST and timezone changes.

## Decision
- Keep `tasks`, `time_blocks`, `time_entries`, and `focus_sessions` as distinct relational models.
- Allow overlapping scheduled `time_blocks` (warn in UI; no DB exclusion constraint).
- Use `timestamptz` for absolute times, `date` for all-day dates, and IANA timezone IDs for user preferences and recurrence rules.
- Never rely on server local timezone.

## Consequences
- Accurate planned-vs-actual analytics and safe DST/timezone changes.
- Slightly more joins, handled cleanly with explicit `select`/`include` and targeted indexes.
