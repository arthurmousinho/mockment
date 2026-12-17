import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createSubscription } from "../subscriptions/_helpers.ts";
import { createCheckout, headers } from "./_helpers.ts";

describe("[POST] /api/v1/checkouts/:id/complete", () => {
  it.each(["APPROVED", "DECLINED"])(
    "should complete checkout with a %s payment",
    async (outcome) => {
      const checkout = await createCheckout();
      const request = await fetch(
        `${API_URL}/checkouts/${checkout.id}/complete`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({ method: "PIX", outcome }),
          signal: ABORT_SIGNAL,
        },
      );
      expect(request.status).toBe(200);
      const response = await request.json();
      expect(response).toMatchObject({
        id: checkout.id,
        status: "COMPLETED",
        paymentId: expect.stringMatching(/^pay_/),
        completedAt: expect.any(String),
      });

      const paymentRequest = await fetch(
        `${API_URL}/payments/${response.paymentId}`,
        { signal: ABORT_SIGNAL },
      );
      expect(paymentRequest.status).toBe(200);
      const paymentResponse = await paymentRequest.json();
      expect(paymentResponse).toMatchObject({
        status: outcome,
        amountInCents: 1250,
        checkoutId: checkout.id,
      });

      const detailsRequest = await fetch(
        `${API_URL}/checkouts/${checkout.id}`,
        { signal: ABORT_SIGNAL },
      );
      expect(detailsRequest.status).toBe(200);
      const detailsResponse = await detailsRequest.json();
      expect(detailsResponse.events).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ type: "CHECKOUT_COMPLETED" }),
        ]),
      );
    },
  );
  it("should activate a subscription after an approved payment", async () => {
    const subscription = await createSubscription();
    const checkout = await createCheckout({ subscriptionId: subscription.id });
    const request = await fetch(
      `${API_URL}/checkouts/${checkout.id}/complete`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          method: subscription.method,
          outcome: "APPROVED",
        }),
        signal: ABORT_SIGNAL,
      },
    );
    expect(request.status).toBe(200);
    const subscriptionRequest = await fetch(
      `${API_URL}/subscriptions/${subscription.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(subscriptionRequest.status).toBe(200);
    const subscriptionResponse = await subscriptionRequest.json();
    expect(subscriptionResponse).toMatchObject({
      status: "ACTIVE",
      nextBillingAt: expect.any(String),
    });
  });
  it("should reject a disallowed payment method", async () => {
    const checkout = await createCheckout();
    const request = await fetch(
      `${API_URL}/checkouts/${checkout.id}/complete`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ method: "CARD", outcome: "APPROVED" }),
        signal: ABORT_SIGNAL,
      },
    );
    expect(request.status).toBe(422);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "UNPROCESSABLE_ENTITY",
      code: 422,
    });
  });
  it("should return 404 for a missing checkout", async () => {
    const id = `chk_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/checkouts/${id}/complete`, {
      method: "POST",
      headers,
      body: JSON.stringify({ method: "PIX", outcome: "APPROVED" }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });
});
