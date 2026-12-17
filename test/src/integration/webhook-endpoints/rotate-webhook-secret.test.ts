import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { createEndpoint, endpointUrl } from "./_helpers.ts";

describe("[PATCH] /api/v1/webhooks/endpoints/:id/secret/rotate", () => {
  it("should generate a different secret", async () => {
    const endpoint = await createEndpoint();
    const request = await fetch(`${endpointUrl}/${endpoint.id}/secret/rotate`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);
    const response = await request.json();
    expect(response.secret).toMatch(/^whsec_[a-f0-9]{64}$/);
    expect(response.secret).not.toBe(endpoint.secret);
  });

  it("should return 404 for a missing endpoint", async () => {
    const id = `whk_${crypto.randomUUID()}`;
    const request = await fetch(`${endpointUrl}/${id}/secret/rotate`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });
});
