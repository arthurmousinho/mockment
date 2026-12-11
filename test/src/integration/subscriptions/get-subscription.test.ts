import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { activateSubscription, createSubscription } from "./_helpers.ts";

describe("[GET] /api/v1/subscriptions/:id", () => {
  it("should return an activated subscription and its events", async () => {
    const subscription = await createSubscription();
    await activateSubscription(subscription);

    const request = await fetch(`${API_URL}/subscriptions/${subscription.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      id: subscription.id,
      customerId: subscription.customerId,
      status: "ACTIVE",
      nextBillingAt: expect.any(String),
    });
    expect(response.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "SUBSCRIPTION_CREATED" }),
        expect.objectContaining({ type: "SUBSCRIPTION_ACTIVATED" }),
      ]),
    );
  });

  it("should return 404 for a missing subscription", async () => {
    const id = `sub_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/subscriptions/${id}`, {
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
