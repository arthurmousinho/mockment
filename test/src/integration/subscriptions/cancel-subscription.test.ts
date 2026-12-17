import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { activateSubscription, createSubscription } from "./_helpers.ts";

describe("[PATCH] /api/v1/subscriptions/:id/cancel", () => {
  it.each(["PENDING", "ACTIVE", "PAUSED"])(
    "should cancel a %s subscription and emit an event",
    async (status) => {
      const subscription = await createSubscription();
      if (status !== "PENDING") await activateSubscription(subscription);
      if (status === "PAUSED") {
        const pauseRequest = await fetch(
          `${API_URL}/subscriptions/${subscription.id}/pause`,
          { method: "PATCH", signal: ABORT_SIGNAL },
        );
        expect(pauseRequest.status).toBe(200);
      }

      const request = await fetch(
        `${API_URL}/subscriptions/${subscription.id}/cancel`,
        { method: "PATCH", signal: ABORT_SIGNAL },
      );
      expect(request.status).toBe(200);
      const response = await request.json();
      expect(response).toMatchObject({
        id: subscription.id,
        status: "CANCELED",
      });

      const detailsRequest = await fetch(
        `${API_URL}/subscriptions/${subscription.id}`,
        { signal: ABORT_SIGNAL },
      );
      expect(detailsRequest.status).toBe(200);
      const detailsResponse = await detailsRequest.json();
      expect(detailsResponse).toMatchObject({ status: "CANCELED" });
      expect(detailsResponse.events).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ type: "SUBSCRIPTION_CANCELED" }),
        ]),
      );
    },
  );

  it("should reject repeated cancellation", async () => {
    const subscription = await createSubscription();
    const cancelRequest = await fetch(
      `${API_URL}/subscriptions/${subscription.id}/cancel`,
      { method: "PATCH", signal: ABORT_SIGNAL },
    );
    expect(cancelRequest.status).toBe(200);

    const request = await fetch(
      `${API_URL}/subscriptions/${subscription.id}/cancel`,
      { method: "PATCH", signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "BAD_REQUEST",
      code: 400,
      message: "Cannot change subscription status from CANCELED to CANCELED.",
    });
  });

  it("should return 404 for a missing subscription", async () => {
    const id = `sub_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/subscriptions/${id}/cancel`, {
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
