---
name: frontend-development
description: Implement or change Mockment web pages, forms, components, and API integration. Use alongside simulation-development for the scenario editor.
---

# Frontend development

Inspect the relevant page, components, HTTP wrapper, and API contract. Examples include `apps/web/src/pages/payments.tsx`, `apps/web/src/http/products-http.ts`, and `apps/web/src/components/api-key-form-dialog.tsx`.

- Keep server state in TanStack Query and local interaction state in React. Use the configured `api` client; follow existing query keys, pagination, mutation invalidation, and error handling.
- Reuse `components/ui` primitives and existing domain components. For comparable forms, follow the existing React Hook Form and Zod patterns; do not force them onto different workflows.
- Handle loading, error, empty, and pagination states where relevant. Keep locally maintained HTTP types consistent with the actual API.
- Check route registration and page title handles in `apps/web/src/lib/router.tsx` when adding or changing navigation.

Run `pnpm --filter web build` and relevant lint checks. Exercise changed interactions and loading/error states when practical, and report any validation limits.
