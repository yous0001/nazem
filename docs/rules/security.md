# Security Rules

- **Auth & Sessions**: Argon2id password hashing, short-lived JWT access tokens (15m, **in memory only** — never `localStorage`/`sessionStorage`) + rotated refresh tokens stored as SHA-256 hashes in PostgreSQL `sessions` and delivered exclusively via `HttpOnly; SameSite=Lax; Path=/api/v1/auth` cookies (`Secure` in production).
- **Google OAuth**: Stateless Authorization Code flow with timing-safe CSRF `state` cookie (`HttpOnly; SameSite=Lax`), verified email check (`email_verified === true`), and same-origin callback URI.
- **RBAC**: Enforce `USER`, `ADMIN`, and `SUPERADMIN` server-side via `@Roles(...)` + `RolesGuard`. Public registration always defaults to `USER`. Deactivating a user revokes all active sessions atomically.
- **Logging Hygiene**: Always redact `req.headers.authorization`, `req.headers.cookie`, and `res.headers["set-cookie"]`. Never dump full request/response headers. Log `2xx`/`3xx` at `debug` (silent by default), `4xx` at `warn`, and `5xx`/errors at `error` (`LOG_LEVEL` configurable).
- **Rate Limiting**: Use distributed rate limiting (Upstash Redis or Vercel firewall controls) for login, registration, password reset, email verification, refresh, and public endpoints. In-memory limits are insufficient in serverless production.
- **Isolation**: Never trust client-supplied `userId`. Always derive from authenticated session and validate ownership of all referenced IDs (prevent cross-user reads/writes/exports).
- **API & Web**: Prevent SQL injection (parameterized queries), mass assignment (strict DTO whitelisting), XSS, and CSRF. Never use wildcard CORS with credentials.
- **Scheduled/Job Endpoints**: Protect with dedicated `CRON_SECRET` or provider signature verification (e.g., QStash). Never expose unauthenticated job endpoints.
- **Secrets**: Never commit `.env` files. Validate required env vars on startup. Never expose DB credentials or signing secrets to the frontend. Separate migration credentials from runtime credentials where practical.
- **Database Access**: Encrypted connections, isolated non-production environments, no production credentials in preview deployments.
