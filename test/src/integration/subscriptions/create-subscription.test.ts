import { describe, expect, it } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer } from "../customers/_helpers.ts";
import { headers, subscriptionFixture, trackSubscription } from "./_helpers.ts";

describe("[POST] /api/v1/subscriptions", () => {
  it("should create a pending subscription and emit an event", async () => {
    const customer = await createCustomer();
    const key = await createApiKey();
    const input = subscriptionFixture(customer.id);

    const request = await fetch(`${API_URL}/subscriptions`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    trackSubscription(response.id, customer.id);
    expect(response).toMatchObject({
      ...input,
      id: expect.stringMatching(/^sub_/),
      status: "PENDING",
      nextBillingAt: null,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });

    const detailsRequest = await fetch(
      `${API_URL}/subscriptions/${response.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(detailsRequest.status).toBe(200);

    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.events).toEqual([
      expect.objectContaining({
        id: expect.stringMatching(/^evt_/),
        type: "SUBSCRIPTION_CREATED",
      }),
    ]);
  });

  it("should default interval count to one", async () => {
    const customer = await createCustomer();
    const key = await createApiKey();
    const { intervalCount: _count, ...input } = subscriptionFixture(
      customer.id,
    );

    const request = await fetch(`${API_URL}/subscriptions`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    trackSubscription(response.id, customer.id);
    expect(response).toMatchObject({ intervalCount: 1, status: "PENDING" });
  });

  it("should require authentication", async () => {
    const request = await fetch(`${API_URL}/subscriptions`, {
      method: "POST",
      headers,
      body: JSON.stringify(subscriptionFixture(`cus_${crypto.randomUUID()}`)),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(401);
    const response = await request.json();
    expect(response).toMatchObject({ error: "UNAUTHORIZED", code: 401 });
  });

  it.each([
    { amountInCents: 0 },
    { amountInCents: 1.5 },
    { intervalCount: 0 },
    { interval: "INVALID" },
    { currency: "INVALID" },
    { method: "INVALID" },
    { customerId: "" },
  ])("should reject invalid input %j", async (invalid) => {
    const key = await createApiKey();

    const request = await fetch(`${API_URL}/subscriptions`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify({
        ...subscriptionFixture(`cus_${crypto.randomUUID()}`),
        ...invalid,
      }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });

  it("should return 404 for a missing customer", async () => {
    const key = await createApiKey();
    const customerId = `cus_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/subscriptions`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify(subscriptionFixture(customerId)),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Customer with ID ${customerId} was not found.`,
    });
  });
});
