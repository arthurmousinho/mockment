import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import {
  activateSubscription,
  createSubscription,
  headers,
} from "./_helpers.ts";

describe("[PATCH] /api/v1/subscriptions/:id", () => {
  it("should persist changed fields while preserving omitted fields", async () => {
    const subscription = await createSubscription();
    const input = {
      amountInCents: 3600,
      currency: "USD",
      interval: "WEEK",
      intervalCount: 2,
      description: "Updated subscription",
    };

    const request = await fetch(`${API_URL}/subscriptions/${subscription.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({
      id: subscription.id,
      ...input,
      customerId: subscription.customerId,
      method: subscription.method,
      status: "PENDING",
      nextBillingAt: null,
    });

    const detailsRequest = await fetch(
      `${API_URL}/subscriptions/${subscription.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse).toMatchObject({ id: subscription.id, ...input });
  });

  it("should update the next billing date when the interval changes", async () => {
    const subscription = await createSubscription();
    await activateSubscription(subscription);
    const beforeRequest = await fetch(
      `${API_URL}/subscriptions/${subscription.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(beforeRequest.status).toBe(200);
    const beforeResponse = await beforeRequest.json();
    const expectedBilling = new Date(beforeResponse.nextBillingAt);
    expectedBilling.setUTCDate(expectedBilling.getUTCDate() + 14);

    const request = await fetch(`${API_URL}/subscriptions/${subscription.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ interval: "WEEK", intervalCount: 2 }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({
      interval: "WEEK",
      intervalCount: 2,
      nextBillingAt: expectedBilling.toISOString(),
    });
  });

  it.each([
    { amountInCents: 0 },
    { intervalCount: -1 },
    { interval: "INVALID" },
    { currency: "INVALID" },
  ])("should reject invalid input %j", async (input) => {
    const subscription = await createSubscription();

    const request = await fetch(`${API_URL}/subscriptions/${subscription.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });

  it("should return 404 for a missing subscription", async () => {
    const id = `sub_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/subscriptions/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ amountInCents: 100 }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Subscription with ID ${id} was not found.`,
    });
  });
});
