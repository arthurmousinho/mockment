---
name: test-development
description: Write or update Mockment black-box HTTP integration tests, including API contracts, business flows, state transitions, and side effects.
---

# Test development

Use the independent `@mockment/test` workspace, Vitest, and native `fetch` against the isolated API server. Inspect the relevant routes, schemas, services, API documentation, and existing tests before writing coverage.

## Organization

- Group integration tests by domain under `test/src/integration/<module>/`, using plural domain names consistent with the API.
- Add a project to `test/vitest.config.ts` for each new test module, with a descriptive API path name and an `include` pattern limited to that module. Keep include patterns inside projects; a broad root-level `include` is merged into every project and causes tests to run multiple times.
- Create one `*.test.ts` file per HTTP endpoint. Use descriptive kebab-case names such as `create-payment.test.ts`, `get-payment.test.ts`, and `list-payments.test.ts`. Keep all scenarios for the same endpoint in its file.
- Give each tested module an `_helpers.ts` file for reusable domain-specific fixtures, resource creation, and setup or cleanup operations. Keep integration-wide constants such as `API_URL` and `ABORT_SIGNAL` in `test/src/integration/common.ts`. Avoid speculative abstractions and do not hide the endpoint under test or its assertions behind helpers.
- When a module needs fixtures or resources from another module, import and reuse the owning module's exported `_helpers.ts` functions instead of duplicating them. Coordinate cleanup when a resource remains referenced by another module.

## Writing tests

- Use one top-level `describe()` per endpoint, titled with its HTTP method in brackets and its full path, such as `[GET] /api/v1/` or `[POST] /api/v1/payments`. Use `it()` with descriptive English names beginning with `should` for each behavior.
- Keep each test focused on one behavior, including the public side effects needed to verify it. Arrange it in execution order: prepare a named resource with a helper, call the endpoint under test and assert its status, then verify each consequence through a separate request and its assertions. Separate these groups with blank lines instead of comments.
- Separate test cases with a blank line. Within each test, add a blank line between fixture setup and the endpoint request, between a request and its response parsing, and between each distinct follow-up operation. Keep the status assertion directly after its request, and keep response parsing directly before its body assertions.
- Name the main fetch result `request`. For follow-up operations, use a short purpose prefix, such as `authRequest` or `listRequest`, and use the matching `authResponse` or `listResponse` for parsed JSON. Name the main parsed body `response` and prepared resources by domain, such as `key`. Assert relevant statuses beside their requests, and parse JSON into a separate variable before asserting its body. Avoid inline fetch or JSON parsing inside assertions.
- Use native `fetch`, import `API_URL` and `ABORT_SIGNAL` from `test/src/integration/common.ts`, and follow the actual authentication requirements. Do not import backend services, internal schemas, Fastify, or Prisma into test cases.
- Assert HTTP status codes, relevant response fields, error contracts, and observable persistence or side effects through public API requests. Cover success, invalid input, missing resources, conflicts, and invalid state transitions where applicable.

Example (the first test in `api-keys/delete-api-key.test.ts`):

```ts
import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { authenticate, createApiKey } from "./_helpers.ts";

describe("Delete API key", () => {
  it("should delete a key and invalidate its secret", async () => {
    const key = await createApiKey();

    const request = await fetch(`${API_URL}/api-keys/${key.id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(204);

    const authRequest = await authenticate(key.rawKey);
    expect(authRequest.status).toBe(401);

    const authResponse = await authRequest.json();
    expect(authResponse).toMatchObject({
      error: "UNAUTHORIZED",
      message: "Invalid API Key.",
    });

    const listRequest = await fetch(`${API_URL}/api-keys?search=${key.id}`, {
      signal: ABORT_SIGNAL,
    });
    const listResponse = await listRequest.json();
    expect(listResponse).toMatchObject({
      data: [],
      pagination: { total: 0 },
    });
  });
});
```

## Isolation and determinism

- Use synthetic, unique fixtures and prepare required state within each test or its hooks. Track resources created by tests in the module helper and clean them up through supported API operations in `afterEach` where applicable. Do not depend on execution order or enable concurrent execution against the shared test database.
- Control virtual time explicitly through the existing API when needed. Use local controlled webhook receivers and bounded waits for asynchronous deliveries. Avoid arbitrary sleeps, real customer data, external services, and mocks of business logic.
- Use only the isolated API and dedicated MySQL test database. Verify the environment before destructive setup or cleanup. Do not modify development data, expose test-only reset endpoints, or manage infrastructure inside individual tests.

## Validation

Run `pnpm --filter @mockment/test typecheck` and `pnpm --filter @mockment/test test` against the prepared test environment. Inspect `scripts/test.mjs` and API startup scripts before preparing infrastructure; do not assume they run the test suite or clean up resources. Confirm that tests actually ran, inspect the diff, and report failures, unavailable infrastructure, and unverified behavior. Do not weaken assertions or change production behavior merely to make tests pass.
