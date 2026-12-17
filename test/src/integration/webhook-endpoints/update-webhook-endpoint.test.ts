import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import {
  createEndpoint,
  endpointFixture,
  endpointUrl,
  jsonHeaders,
} from "./_helpers.ts";

describe("[PATCH] /api/v1/webhooks/endpoints/:id", () => {
  it("should persist updated URL and events without exposing the secret", async () => {
    const endpoint = await createEndpoint();
    const input = { ...endpointFixture(), events: ["PAYMENT_APPROVED"] };
    const request = await fetch(`${endpointUrl}/${endpoint.id}`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({ id: endpoint.id, ...input });
    expect(response).not.toHaveProperty("secret");

    const listRequest = await fetch(`${endpointUrl}?search=${endpoint.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(listRequest.status).toBe(200);
    const listResponse = await listRequest.json();
    expect(listResponse.data).toMatchObject([{ id: endpoint.id, ...input }]);
  });

  it.each([
    { url: "invalid" },
    { events: [] },
    { events: ["PAYMENT_CREATED", "PAYMENT_CREATED"] },
  ])("should reject invalid input %j", async (input) => {
    const endpoint = await createEndpoint();
    const request = await fetch(`${endpointUrl}/${endpoint.id}`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });

  it("should return 404 for a missing endpoint", async () => {
    const id = `whk_${crypto.randomUUID()}`;
    const request = await fetch(`${endpointUrl}/${id}`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify(endpointFixture()),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });
});
