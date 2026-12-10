import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { authenticate, createApiKey } from "./_helpers.ts";

describe("[PATCH] /api/v1/api-keys/:id/rotate", () => {
  it("should replace the secret and invalidate the old one", async () => {
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/api-keys/${key.id}/rotate`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response.rawKey).toMatch(/^mk_test_[a-f0-9]{64}$/);
    expect(response.rawKey).not.toBe(key.rawKey);

    const oldRequest = await authenticate(key.rawKey);
    expect(oldRequest.status).toBe(401);

    const newRequest = await authenticate(response.rawKey);
    expect(newRequest.status).toBe(404);
  });

  it("should reject rotation of a revoked key", async () => {
    const key = await createApiKey();
    const revokeRequest = await fetch(`${API_URL}/api-keys/${key.id}/revoke`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(revokeRequest.status).toBe(204);

    const request = await fetch(`${API_URL}/api-keys/${key.id}/rotate`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(409);

    const response = await request.json();
    expect(response).toMatchObject({ error: "CONFLICT" });
  });

  it("should return 404 for a missing key", async () => {
    const request = await fetch(`${API_URL}/api-keys/aky_missing/rotate`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND" });
  });
});
