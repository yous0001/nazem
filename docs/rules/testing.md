# Testing Rules

- **Backend**: Jest + Supertest against an isolated PostgreSQL test database (never production).
- **Frontend**: Vitest + React Testing Library.
- **E2E**: Playwright for critical user flows.

## Mandatory Coverage Areas

- **Database**: Foreign keys, unique constraints, partial unique indexes (active focus session, recurrence uniqueness), composite FKs, transactions and rollbacks, optimistic concurrency (`409`), deletion policies, historical preservation, timezone & DST handling, Arabic & English search.
- **Security**: Cross-user access rejection for every private resource, UUID validation, auth flows, token rotation.
- **Serverless**: Concurrent requests, duplicate job delivery, retries, expired claims, idempotent focus completion, cold-start resilience, connection reuse, cookie forwarding.
- **Performance**: Measure Neon query latency, cold/warm starts, API latency, bundle size, and document test region/dataset/plan before claiming targets are met.
