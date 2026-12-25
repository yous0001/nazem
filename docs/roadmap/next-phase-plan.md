# Nazem (نظم) — Phased Product Roadmap

Complete phased implementation plan following [AGENTS.md](../../AGENTS.md) rules (strict TypeScript, ≤300 lines per file, backend layering, Prisma migrations on Neon, serverless-compatible, bilingual EN/AR RTL/LTR).

---

## Phase A — Core Timeline & Mobile Polish *(Tomorrow — High Priority)*

Fast, high-impact daily UX upgrades using mostly existing APIs.

### A1. Enhance Dragability on Mobile (Timeline Touch UX)
- **Long-press to activate drag** (~250ms press-and-hold on touch pointers; immediate on mouse/pen).
- **Haptic feedback** (`navigator.vibrate?.(12)`) when drag engages and on 15-minute snap ticks.
- **Prevent scroll conflicts**: apply `touch-action: none` **only** while dragging and on resize handles (`role="separator"`).
- **Live floating time pill** above the dragged block showing `start – end (duration)` so fingers never obscure timing.
- **Larger resize hit target** on mobile (`h-5 sm:h-2.5` invisible grab area).
- **Auto-scroll to current time ("Now")** when opening `/today`.

### A2. Full Task Editing on Timeline (Pen Icon + Edit Dialog)
- Add **Edit (`Pencil`) button** inside the event card action tray on `DayTimelineCanvas`.
- Create reusable **`TaskEditDialog`** (`frontend/src/features/timeline/task-edit-dialog.tsx`):
  - Bottom-sheet on mobile (`< lg`), centered glass modal on desktop (`lg+`).
  - Edits task fields (`title`, `priority`, `color`, `iconValue` via `TaskIconPicker`, checklist steps) + time-block fields (`startTime`, `Duration`/`From–To` via `TimePicker` & `DurationPicker`).
  - Saves via `PATCH /api/v1/tasks/:id` and `PATCH /api/v1/time-blocks/:id` with optimistic concurrency (`version`, HTTP `409`).

### A3. Subtasks / Checklists Inside Timeline Cards
- Display compact progress pills (`2/4 steps`) on timeline cards when a task has checklist items.
- Allow checking off steps directly inside `TaskEditDialog`.

### A4. Undo / Toast Actions
- Lightweight global toast system with **"Undo"** after deleting, unscheduling, completing, or moving a task/time block.

---

## Phase B — Personalization & Brand Themes

Make Nazem feel uniquely yours, inspired by Structured.

### B1. Per-Day Custom Waking / Sleep Hours
- **Backend**: Add `dailySchedule` (`Json? @map("daily_schedule")`) on `UserPreference` keyed by weekday (`"0".."6"` → `{ wakeUpTime, bedtime }`) via Prisma migration `add_per_day_sleep_schedule`.
- **Frontend**: Toggle in the inline Sleep Hours customizer (**"Apply to all days"** vs **"Only this weekday"**) + **Weekly Waking Hours** grid in `/settings`.

### B2. Full UI Accent Theme Customization (Including Logo Harmony)
- **Backend**: Add `accentTheme` (`@default("violet") @db.VarChar(24)`) to `UserPreference`.
- **Frontend**: Define `[data-accent="..."]` CSS palettes in `frontend/src/styles/index.css` (Violet, Ocean Blue, Emerald, Sunset Coral, Rose Pink, Amber Gold, Slate Mono).
- Sync `document.documentElement.dataset.accent` and `<meta name="theme-color">` dynamically.
- Update **`BrandLogo`** with accent-matched glow/tint so the logo harmonizes with every palette.
- Add **Theme Color Swatch Picker** in `/settings`.

### B3. First-Run Onboarding Experience
- Calm 3-step welcome modal for new accounts: pick **language (EN/AR)**, **accent theme**, and **waking/bedtime hours**.

---

## Phase C — Notifications & Reminders (PWA Web Push + In-App)

Keep users on track even when the app is closed.

- **Database**: `PushSubscription` table (`id`, `userId`, `endpoint` unique, `p256dh`, `auth`, `userAgent`, `createdAt`) + `notificationsEnabled` & `reminderMinutesBefore` on `UserPreference` + `notifiedAt` on `TimeBlock` (idempotency).
- **Backend (`NotificationsModule` + `notifications.options.ts` + Provider Pattern)**:
  - `WebPushProvider` (`web-push` + VAPID keys: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`).
  - Endpoints: `GET /api/v1/notifications/public-key`, `POST/DELETE /api/v1/notifications/subscriptions`.
  - Scheduled trigger `POST /api/v1/internal/reminders/dispatch` protected by `CRON_SECRET` (stateless, bounded batch, idempotent).
- **Frontend & SW**:
  - `push` + `notificationclick` listeners in `frontend/public/sw.js` opening `/today` or `/day/:date`.
  - Notifications card in `/settings`: toggle, permission prompt, lead time (`At start`, `5m`, `10m`, `15m`, `30m`), and **Send test notification** button.
  - Foreground in-app toast fallback.

---

## Phase D — Recurring Tasks, Quick Capture & Focus Mode

### D1. Recurring Tasks & Routines
- Lightweight recurrence rules (Daily, Weekdays, Weekly, Custom days) stored in PostgreSQL and projected cleanly onto upcoming timelines.

### D2. Quick Capture (`Ctrl+K` / `Cmd+K` Command Palette)
- Keyboard-first command palette to navigate pages, search tasks, or quick-schedule (`"Gym at 7pm for 45m"`).

### D3. Focus Mode (`/focus` — Pomodoro + Deep Work)
- Dedicated `FocusSession` model (separate from Tasks, Time Blocks, and Time Entries per [AGENTS.md](../../AGENTS.md)).
- Live circular timer ring linked to any timeline block, pause/resume/complete, optional ambient sound toggle, and server-side persistence.

---

## Phase E — Calendar & Analytics Views

### E1. Calendar View (`/calendar`)
- Month & week overview backed by `/api/v1/time-blocks` and `/api/v1/tasks`.
- Subtle density heatmap highlighting busy vs. light days; clicking any day navigates to `/day/:date`.

### E2. Analytics Dashboard (`/analytics`)
- Planned vs. completed tasks, focus minutes per day/week, daily streaks, and breakdowns by category, priority, and color.

---

## Phase F — SaaS Hardening, Performance & Portability

### F1. Route-Level Code Splitting (`React.lazy`)
- Split heavy pages (`/admin`, `/settings`, `/profile`, `/analytics`, `/calendar`, `/focus`) to clear Vite's `>500 kB` chunk warning and speed up mobile PWA load.

### F2. Export & Data Portability
- One-click **JSON / CSV backup export** and **`.ics` calendar feed export** in `/settings`.

### F3. OpenAPI Contract Sync Automation
- Automate generating `frontend/src/types/generated/api.types.ts` directly from backend Swagger export so contracts never drift.
