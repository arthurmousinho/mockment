import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { authenticate, trackKey } from "./_helpers.ts";

describe("[POST] /api/v1/api-keys", () => {
  it("should create a key with a usable secret and trimmed name", async () => {
    const request = await fetch(`${API_URL}/api-keys`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "  Integration key  " }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    trackKey(response.id);
    expect(response).toMatchObject({
      id: expect.stringMatching(/^aky_/),
      name: "Integration key",
      rawKey: expect.stringMatching(/^mk_test_[a-f0-9]{64}$/),
    });

    const authRequest = await authenticate(response.rawKey);
    expect(authRequest.status).toBe(404);
  });

  it.each([{}, { name: "ab" }, { name: "x".repeat(101) }, { name: 12 }])(
    "should reject an invalid name: %j",
    async (body) => {
      const request = await fetch(`${API_URL}/api-keys`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal: ABORT_SIGNAL,
      });
      expect(request.status).toBe(400);

      const response = await request.json();
      expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
    },
  );
});
