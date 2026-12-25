# Design System — Nazem (نظم)

## 1. Visual Direction

- Inspired by **Structured** (approachable, visual daily timeline with color-coded blocks and icons) and **Linear** (crisp typography, high signal-to-noise ratio, fast keyboard interactions).
- Support **Light**, **Dark**, and **System** themes, plus user-selectable accent colors.
- Full bilingual support: **English (LTR)** and **Arabic (RTL)** using logical CSS properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`).

## 2. Core UI Stack

- **Styling**: Tailwind CSS
- **Components**: shadcn/ui (Radix primitives)
- **Icons**: Lucide React
- **Charts**: Recharts
- **Drag and Drop**: dnd-kit

## 3. Tokens & Layout Principles

- Use semantic CSS variables for background, surface, border, muted text, primary text, accent, success, warning (overlaps), and destructive states.
- Consistent spacing scale and rounded corners compatible with compact and comfortable timeline densities.
- Clear visual differentiation between:
  - Planned time blocks
  - Actual tracked time entries
  - Completed / skipped tasks
  - Overlapping block warnings (non-blocking visual indicator)
- Typography must include clean Latin and Arabic font pairings with tabular numerals (`tabular-nums`) for timeline hours, durations, and focus timers.

## 4. Branding Assets

- Official logo: `nazem-logo.png` (repository root).
- Product name display: **Nazem** (EN) / **نظم** (AR).
- PWA manifest icons live under `frontend/public/icons/`.
