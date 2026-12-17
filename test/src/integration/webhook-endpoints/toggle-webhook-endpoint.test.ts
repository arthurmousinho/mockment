import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { createEndpoint, endpointUrl, jsonHeaders } from "./_helpers.ts";

describe("[PATCH] /api/v1/webhooks/endpoints/:id/toggle", () => {
  it("should disable and re-enable an endpoint", async () => {
    const endpoint = await createEndpoint();
    const request = await fetch(`${endpointUrl}/${endpoint.id}/toggle`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ enabled: false }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({ id: endpoint.id, enabled: false });
    expect(response).not.toHaveProperty("secret");

    const listRequest = await fetch(`${endpointUrl}?search=${endpoint.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(listRequest.status).toBe(200);
    const listResponse = await listRequest.json();
    expect(listResponse.data).toMatchObject([
      { id: endpoint.id, enabled: false },
    ]);

    const enableRequest = await fetch(`${endpointUrl}/${endpoint.id}/toggle`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ enabled: true }),
      signal: ABORT_SIGNAL,
    });
    expect(enableRequest.status).toBe(200);
    const enableResponse = await enableRequest.json();
    expect(enableResponse).toMatchObject({ id: endpoint.id, enabled: true });
  });

  it.each([{}, { enabled: "invalid" }])(
    "should reject invalid input %j",
    async (input) => {
      const endpoint = await createEndpoint();
      const request = await fetch(`${endpointUrl}/${endpoint.id}/toggle`, {
        method: "PATCH",
        headers: jsonHeaders,
        body: JSON.stringify(input),
        signal: ABORT_SIGNAL,
      });
      expect(request.status).toBe(400);
      const response = await request.json();
      expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
    },
  );

  it("should return 404 for a missing endpoint", async () => {
    const id = `whk_${crypto.randomUUID()}`;
    const request = await fetch(`${endpointUrl}/${id}/toggle`, {
      method: "PATCH",
      headers: jsonHeaders,
      body: JSON.stringify({ enabled: true }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });
});
