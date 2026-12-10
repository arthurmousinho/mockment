import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { authenticate, createApiKey } from "./_helpers.ts";

describe("[PATCH] /api/v1/api-keys/:id/revoke", () => {
  it("should revoke a key and reject repeated revocation", async () => {
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/api-keys/${key.id}/revoke`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(204);

    const authRequest = await authenticate(key.rawKey);
    expect(authRequest.status).toBe(401);

    const authResponse = await authRequest.json();
    expect(authResponse).toMatchObject({
      error: "UNAUTHORIZED",
      message: "API Key revoked.",
    });

    const repeatRequest = await fetch(`${API_URL}/api-keys/${key.id}/revoke`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(repeatRequest.status).toBe(409);

    const repeatResponse = await repeatRequest.json();
    expect(repeatResponse).toMatchObject({ error: "CONFLICT" });
  });

  it("should return 404 for a missing key", async () => {
    const request = await fetch(`${API_URL}/api-keys/aky_missing/revoke`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND" });
  });
});
