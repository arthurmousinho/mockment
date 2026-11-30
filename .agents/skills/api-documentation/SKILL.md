---
name: api-documentation
description: Create or update Mockment OpenAPI endpoint documentation and align it with implemented request and response behavior.
---

# API documentation

Inspect the route, request and response schemas, service behavior, and a comparable file such as `apps/api/src/app/docs/product.docs.ts`. Route schemas are attached to Fastify routes and exposed through the configured OpenAPI documentation.

- Update the relevant `apps/api/src/app/docs/*.docs.ts` entry and its route attachment when needed. Reuse `apps/api/src/common/openapi.ts` helpers and existing Zod schemas instead of duplicating shapes.
- Describe actual parameters, authentication, content types, status codes, and response/error shapes. Check the route and error handler; do not assume all errors share one shape.
- Keep documented examples and descriptions consistent with behavior and coordinate intentional contract changes with affected clients.

Run `pnpm --filter @mockment/api build`. When practical, inspect generated OpenAPI output for the changed endpoint and verify it matches the implementation; report if this was not possible.
