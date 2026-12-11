import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { activateSubscription, createSubscription } from "./_helpers.ts";

describe("[PATCH] /api/v1/subscriptions/:id/pause", () => {
  it("should pause an active subscription and emit an event", async () => {
    const subscription = await createSubscription();
    await activateSubscription(subscription);

    const request = await fetch(
      `${API_URL}/subscriptions/${subscription.id}/pause`,
      { method: "PATCH", signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({ id: subscription.id, status: "PAUSED" });

    const detailsRequest = await fetch(
      `${API_URL}/subscriptions/${subscription.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.status).toBe("PAUSED");
    expect(detailsResponse.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "SUBSCRIPTION_PAUSED" }),
      ]),
    );
  });

  it("should reject pausing a pending subscription without adding an event", async () => {
    const subscription = await createSubscription();

    const request = await fetch(
      `${API_URL}/subscriptions/${subscription.id}/pause`,
      { method: "PATCH", signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "BAD_REQUEST",
      code: 400,
      message: "Cannot change subscription status from PENDING to PAUSED.",
    });

    const detailsRequest = await fetch(
      `${API_URL}/subscriptions/${subscription.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.status).toBe("PENDING");
    expect(detailsResponse.events).toHaveLength(1);
  });

  it("should return 404 for a missing subscription", async () => {
    const id = `sub_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/subscriptions/${id}/pause`, {
      method: "PATCH",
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
