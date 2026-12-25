# ADR-004: OpenAPI-Generated TypeScript Contracts

- **Status**: Accepted
- **Date**: 2026-12-25

## Context
Because `frontend/` and `backend/` are independent applications that cannot import each other's code, they need a single authoritative API contract without duplicating types manually.

## Decision
Generate the OpenAPI spec from NestJS DTOs and Swagger decorators, and generate TypeScript types for the frontend at `frontend/src/types/generated/api.types.ts`.

## Consequences
- Generated files must never be edited manually.
- Prisma models and internal backend types never leak to the frontend.
- CI should detect incompatible API contract changes.
