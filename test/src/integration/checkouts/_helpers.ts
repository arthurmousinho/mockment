import { afterEach, expect } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";

const ids = new Set<string>();
export const headers = { "content-type": "application/json" };
export const checkoutFixture = () => ({
  amountInCents: 1250,
  currency: "BRL",
  allowedMethods: ["PIX"],
});
export function trackCheckout(id: string) {
  ids.add(id);
}
export async function createCheckout(input: object = checkoutFixture()) {
  const key = await createApiKey();
  const request = await fetch(`${API_URL}/checkouts`, {
    method: "POST",
    headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
    body: JSON.stringify(input),
    signal: ABORT_SIGNAL,
  });
  expect(request.status).toBe(201);
  const checkout = (await request.json()) as {
    id: string;
    status: string;
    link: string;
  };
  trackCheckout(checkout.id);
  return checkout;
}
afterEach(async () => {
  for (const id of ids) {
    const request = await fetch(`${API_URL}/checkouts/${id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    if (response.status === "OPEN") {
      const cancelRequest = await fetch(`${API_URL}/checkouts/${id}/cancel`, {
        method: "PATCH",
        signal: ABORT_SIGNAL,
      });
      expect(cancelRequest.status).toBe(200);
    }
    ids.delete(id);
  }
});
