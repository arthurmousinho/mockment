import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { createEndpoint, endpointUrl } from "./_helpers.ts";

describe("[DELETE] /api/v1/webhooks/endpoints/:id", () => {
  it("should delete the endpoint", async () => {
    const endpoint = await createEndpoint();
    const request = await fetch(`${endpointUrl}/${endpoint.id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(204);

    const listRequest = await fetch(`${endpointUrl}?search=${endpoint.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(listRequest.status).toBe(200);
    const listResponse = await listRequest.json();
    expect(listResponse).toMatchObject({ data: [], pagination: { total: 0 } });
  });

  it("should return 404 for a missing endpoint", async () => {
    const id = `whk_${crypto.randomUUID()}`;
    const request = await fetch(`${endpointUrl}/${id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });
});
