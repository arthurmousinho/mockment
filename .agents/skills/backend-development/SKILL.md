---
name: backend-development
description: Implement or change Mockment API routes, validation, services, and business flows. Use with database, API documentation, or simulation skills when those areas are affected.
---

# Backend development

Keep HTTP parsing and responses in Fastify routes and business rules, persistence, and orchestration in services. Inspect the relevant route, schema, service, and callers, such as `apps/api/src/app/routes/payment.routes.ts` and `apps/api/src/app/services/payment.service.ts`.

- Parse request data with existing Zod schemas at route boundaries; use the shared HTTP errors when appropriate. Check the endpoint's actual authentication and error behavior before changing it.
- Reuse service methods for state transitions and their side effects. Trace events and webhook dispatch, checkout/payment interactions, or virtual time and subscription processing when affected.
- Reuse pagination, search, and ID helpers in `apps/api/src/common/`. Preserve response shapes and update consumers when a contract intentionally changes.
- Coordinate schema migrations with the database skill and endpoint descriptions with the API documentation skill when applicable.

Run `pnpm --filter @mockment/api build` and relevant lint or targeted behavior checks. Verify affected transitions, errors, and side effects; report any checks that could not run.
