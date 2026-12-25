# General Engineering Rules

- Follow SOLID, DRY, KISS, YAGNI, and separation of concerns.
- Feature-based architecture in both `frontend/` and `backend/`.
- **Strict TypeScript**: `strict: true`, no `any`, use `unknown` and narrow, avoid unsafe type assertions, unnecessary non-null assertions, and `@ts-ignore`. Explicit return types on public functions.
- **File size**: Maximum 300 lines per authored source file. Review functions over ~50 lines. Split by responsibility, never into meaningless fragments. Generated files, lockfiles, and SQL migrations are exempt.
- **No shortcuts**: No unrelated changes, no duplicated business logic, no undocumented workarounds, no incomplete implementations presented as done.
- **Truthful verification**: Never claim a test, lint, build, or command passed unless it was actually executed successfully.
- **Branding**: English name `Nazem`, Arabic name `نظم` (never `ناظم`), technical ID `nazem`.
