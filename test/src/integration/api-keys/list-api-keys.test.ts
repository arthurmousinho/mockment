import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createApiKey } from "./_helpers.ts";

describe("[GET] /api/v1/api-keys", () => {
  it("should find a key without exposing its secret or hash", async () => {
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/api-keys?search=${key.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      data: [{ id: key.id, name: key.name, revokedAt: null }],
      pagination: { total: 1 },
    });
    expect(response.data[0]).not.toHaveProperty("rawKey");
    expect(response.data[0]).not.toHaveProperty("keyHash");
  });

  it("should reject invalid pagination", async () => {
    const request = await fetch(`${API_URL}/api-keys?page=0`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
