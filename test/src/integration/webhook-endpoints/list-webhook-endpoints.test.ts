import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { createEndpoint, endpointUrl } from "./_helpers.ts";

describe("[GET] /api/v1/webhooks/endpoints", () => {
  it("should search endpoints and return pagination without secrets", async () => {
    const endpoint = await createEndpoint();
    const request = await fetch(
      `${endpointUrl}?search=${endpoint.id}&page=1&limit=1`,
      { signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({
      data: [{ id: endpoint.id, url: endpoint.url, events: endpoint.events }],
      pagination: { total: 1 },
    });
    expect(response.data[0]).not.toHaveProperty("secret");
  });

  it("should reject invalid pagination", async () => {
    const request = await fetch(`${endpointUrl}?page=0`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
