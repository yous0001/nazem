# Security Rules

- **Auth & Sessions**: Argon2id password hashing, JWT access tokens + rotated refresh tokens stored in PostgreSQL `sessions`.
- **Rate Limiting**: Use distributed rate limiting (Upstash Redis or Vercel firewall controls) for login, registration, password reset, email verification, refresh, and public endpoints. In-memory limits are insufficient in serverless production.
- **Isolation**: Never trust client-supplied `userId`. Always derive from authenticated session and validate ownership of all referenced IDs (prevent cross-user reads/writes/exports).
- **API & Web**: Prevent SQL injection (parameterized queries), mass assignment (strict DTO whitelisting), XSS, and CSRF. Never use wildcard CORS with credentials.
- **Scheduled/Job Endpoints**: Protect with dedicated `CRON_SECRET` or provider signature verification (e.g., QStash). Never expose unauthenticated job endpoints.
- **Secrets**: Never commit `.env` files. Validate required env vars on startup. Never expose DB credentials or signing secrets to the frontend. Separate migration credentials from runtime credentials where practical.
- **Database Access**: Encrypted connections, isolated non-production environments, no production credentials in preview deployments.
