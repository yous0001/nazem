# UI / UX Guidelines — Nazem (نظم)

## 1. Navigation & Routes

Core React Router routes (all must work when loaded directly via Vercel SPA fallback):

- `/today` — Daily timeline for today
- `/day/:date` — Daily timeline for `YYYY-MM-DD`
- `/inbox` — Unscheduled quick-capture tasks
- `/tasks` — Full task list with search and filters
- `/calendar` — Multi-day / weekly / monthly calendar views
- `/focus` — Active focus timer and session history
- `/analytics` — Planned vs actual reports and exports
- `/settings` — Preferences, language, timezone, theme, notifications, account

## 2. Timeline UX

- Respect user preferences: wake-up time, bedtime, snap interval, density, time format (12h/24h), first day of week.
- Smooth drag-and-drop creation, moving, and resizing via `dnd-kit`.
- Overlapping scheduled blocks stay visible side-by-side with a non-blocking warning indicator.
- Keyboard shortcuts for fast navigation and quick task creation.

## 3. States & Error Handling

- Every async view defines explicit loading (skeleton), empty, error (with retry), and success states.
- Use optimistic updates where appropriate with automatic rollback on HTTP `409` or network errors.
- Show clear, localized feedback for validation errors, version conflicts, and offline/reconnecting states.

## 4. Accessibility & Responsiveness

- Full keyboard operability and visible focus indicators.
- Proper ARIA labels and semantic landmarks.
- Sufficient contrast in both light and dark themes.
- Mobile-first responsive layout usable on phones, tablets, and desktop screens, including installed PWA mode.
- Mirror directional icons and navigation flows properly in RTL mode (Arabic).
