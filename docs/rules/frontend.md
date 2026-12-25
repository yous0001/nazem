# Frontend Rules (`frontend/`)

- React + Vite + TypeScript + React Router + Tailwind CSS + shadcn/ui + Lucide React.
- Server state: **TanStack Query** (invalidation, refetch on focus/reconnect, polling where needed).
- Client UI state: **Zustand**.
- Forms: **React Hook Form** + **Zod**.
- API types come exclusively from `frontend/src/types/generated/api.types.ts` (never manually edited; never import backend or Prisma types).
- **Localization**: Full English (LTR) and Arabic (RTL) support via `i18next` and CSS logical properties.
- **Themes**: Light, dark, and system themes.
- **UX**: Handle loading, empty, error, and optimistic rollback states cleanly. Respect `409` concurrency conflicts by refreshing affected queries.
- **Env vars**: All `VITE_*` variables are public. Never put database URLs, JWT secrets, or private keys in frontend env.
- Never import from `backend/`.
