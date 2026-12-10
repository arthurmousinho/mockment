import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { authenticate, createApiKey } from "./_helpers.ts";

describe("[DELETE] /api/v1/api-keys/:id", () => {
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
    expect(listRequest.status).toBe(200);

    const listResponse = await listRequest.json();
    expect(listResponse).toMatchObject({ data: [], pagination: { total: 0 } });
  });

  it("should return 404 for a missing key", async () => {
    const request = await fetch(`${API_URL}/api-keys/aky_missing`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND" });
  });
});
