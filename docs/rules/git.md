# Git & Workflow Rules

## Branching

- `main` — Production
- `develop` — Staging
- `feature/NAZ-XXX-short-description` — Feature work (Vercel Preview)
- `fix/NAZ-XXX-short-description` — Bug fixes
- `refactor/NAZ-XXX-short-description` — Refactors

## Commits & PRs

- Use **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- Keep changes focused to a single task/ticket.
- Update relevant documentation alongside code changes.
- Verify CI checks (lint, format, typecheck, Prisma validation, tests, builds) before merging.
- Ensure Windows/PowerShell compatibility for root convenience scripts.
