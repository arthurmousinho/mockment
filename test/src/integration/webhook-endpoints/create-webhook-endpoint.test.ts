import { describe, expect, it } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL } from "../common.ts";
import {
  endpointFixture,
  endpointUrl,
  jsonHeaders,
  trackEndpoint,
} from "./_helpers.ts";

describe("[POST] /api/v1/webhooks/endpoints", () => {
  it("should create an enabled endpoint and expose its secret only on creation", async () => {
    const key = await createApiKey();
    const input = endpointFixture();
    const request = await fetch(endpointUrl, {
      method: "POST",
      headers: { ...jsonHeaders, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    trackEndpoint(response.id);
    expect(response).toMatchObject({
      ...input,
      id: expect.stringMatching(/^whk_/),
      enabled: true,
      secret: expect.stringMatching(/^whsec_[a-f0-9]{64}$/),
    });

    const listRequest = await fetch(`${endpointUrl}?search=${response.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(listRequest.status).toBe(200);
    const listResponse = await listRequest.json();
    expect(listResponse.data).toHaveLength(1);
    expect(listResponse.data[0]).toMatchObject({ ...input, id: response.id });
    expect(listResponse.data[0]).not.toHaveProperty("secret");
  });

  it("should require authentication", async () => {
    const request = await fetch(endpointUrl, {
      method: "POST",
      headers: jsonHeaders,
      body: JSON.stringify(endpointFixture()),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(401);
    const response = await request.json();
    expect(response).toMatchObject({ error: "UNAUTHORIZED", code: 401 });
  });

  it.each([
    { url: "invalid" },
    { events: [] },
    { events: ["INVALID"] },
    { events: ["PAYMENT_CREATED", "PAYMENT_CREATED"] },
  ])("should reject invalid input %j", async (invalid) => {
    const key = await createApiKey();
    const request = await fetch(endpointUrl, {
      method: "POST",
      headers: { ...jsonHeaders, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify({ ...endpointFixture(), ...invalid }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
