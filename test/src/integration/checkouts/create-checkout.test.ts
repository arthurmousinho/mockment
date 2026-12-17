import { describe, expect, it } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createSubscription } from "../subscriptions/_helpers.ts";
import { checkoutFixture, headers, trackCheckout } from "./_helpers.ts";

describe("[POST] /api/v1/checkouts", () => {
  it("should create a standalone checkout and emit an event", async () => {
    const key = await createApiKey();
    const input = checkoutFixture();
    const request = await fetch(`${API_URL}/checkouts`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);
    const response = await request.json();
    trackCheckout(response.id);
    expect(response).toMatchObject({
      ...input,
      id: expect.stringMatching(/^chk_/),
      status: "OPEN",
      paymentId: null,
      link: expect.any(String),
    });

    const detailsRequest = await fetch(`${API_URL}/checkouts/${response.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "CHECKOUT_CREATED" }),
      ]),
    );
  });

  it("should create a checkout from a pending subscription", async () => {
    const subscription = await createSubscription();
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/checkouts`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify({ subscriptionId: subscription.id }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);
    const response = await request.json();
    trackCheckout(response.id);
    expect(response).toMatchObject({
      subscriptionId: subscription.id,
      customerId: subscription.customerId,
      amountInCents: subscription.amountInCents,
      allowedMethods: [subscription.method],
    });
  });

  it("should require authentication", async () => {
    const request = await fetch(`${API_URL}/checkouts`, {
      method: "POST",
      headers,
      body: JSON.stringify(checkoutFixture()),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(401);
    const response = await request.json();
    expect(response).toMatchObject({ error: "UNAUTHORIZED", code: 401 });
  });

  it.each([
    { amountInCents: 0 },
    { currency: "INVALID" },
    { allowedMethods: [] },
  ])("should reject invalid input %j", async (invalid) => {
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/checkouts`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify({ ...checkoutFixture(), ...invalid }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
