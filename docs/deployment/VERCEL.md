# Vercel Configuration — Nazem (نظم)

Connect the single Git repository to **two independent Vercel projects**.

## 1. Frontend Project (`nazem-frontend`)

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework | Vite |
| Install Command | `pnpm install --frozen-lockfile` |
| Build Command | `pnpm build` |
| Output Directory | `dist` |

- Configure SPA fallback routing so React Router paths (`/today`, `/day/:date`, `/inbox`, `/tasks`, `/calendar`, `/focus`, `/analytics`, `/settings`) work on direct load.
- Evaluate `/api/v1/*` rewrites **before** the SPA fallback so API errors never return `index.html`.

## 2. Backend Project (`nazem-backend`)

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Framework | NestJS |
| Runtime | Supported Node.js LTS |
| Install Command | `pnpm install --frozen-lockfile` |
| Database | Neon PostgreSQL |

Validate the exact NestJS + Vercel entry point and build configuration during Phase 01 against the chosen stable versions.

## 3. Domain & Plan Limitations

- Placeholder domains: `nazem.example.com` (frontend) and `api.nazem.example.com` (backend).
- Prefer same-origin `/api/v1/*` rewrite on the frontend domain for clean auth cookies.
- Keep Vercel compute region close to the Neon database region.
- **Hosting limits**: Verify current Vercel Cron frequency and function duration limits before implementing minute-level reminders; do not assume free tiers support minute-level cron jobs.
