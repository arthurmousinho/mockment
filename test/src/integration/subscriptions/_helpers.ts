import { afterEach, expect } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer, retainCustomer } from "../customers/_helpers.ts";

const subscriptions = new Set<string>();
export const headers = { "content-type": "application/json" };

export function subscriptionFixture(customerId: string) {
  return {
    customerId,
    amountInCents: 2400,
    currency: "BRL",
    method: "PIX",
    interval: "MONTH",
    intervalCount: 1,
    description: `Subscription ${crypto.randomUUID()}`,
  };
}

export function trackSubscription(id: string, customerId: string) {
  subscriptions.add(id);
  retainCustomer(customerId);
}

export async function createSubscription(
  input?: ReturnType<typeof subscriptionFixture>,
) {
  const customer = input ? undefined : await createCustomer();
  const data = input ?? subscriptionFixture(customer!.id);
  const key = await createApiKey();
  const request = await fetch(`${API_URL}/subscriptions`, {
    method: "POST",
    headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
    body: JSON.stringify(data),
    signal: ABORT_SIGNAL,
  });
  expect(request.status).toBe(201);
  const subscription = (await request.json()) as typeof data & {
    id: string;
    status: string;
    nextBillingAt: string | null;
  };
  trackSubscription(subscription.id, data.customerId);
  return subscription;
}

export async function activateSubscription(subscription: {
  id: string;
  method: string;
}) {
  const key = await createApiKey();
  const checkoutRequest = await fetch(`${API_URL}/checkouts`, {
    method: "POST",
    headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
    body: JSON.stringify({ subscriptionId: subscription.id }),
    signal: ABORT_SIGNAL,
  });
  expect(checkoutRequest.status).toBe(201);
  const checkout = (await checkoutRequest.json()) as { id: string };

  const completeRequest = await fetch(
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
  expect(completeRequest.status).toBe(200);
}

afterEach(async () => {
  for (const id of subscriptions) {
    const detailsRequest = await fetch(`${API_URL}/subscriptions/${id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    if (detailsResponse.status !== "CANCELED") {
      const cancelRequest = await fetch(
        `${API_URL}/subscriptions/${id}/cancel`,
        { method: "PATCH", signal: ABORT_SIGNAL },
      );
      expect(cancelRequest.status).toBe(200);
    }
    subscriptions.delete(id);
  }
});
