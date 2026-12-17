import { expect } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";

export function paymentFixture() {
  const unique = crypto.randomUUID();
  return {
    amountInCents: 1250,
    currency: "BRL",
    method: "PIX",
    description: `Payment ${unique}`,
    externalId: `payment-${unique}`,
    idempotencyKey: `key-${unique}`,
  };
}

export async function createPayment(input = paymentFixture()) {
  const key = await createApiKey();
  const request = await fetch(`${API_URL}/payments`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${key.rawKey}`,
    },
    body: JSON.stringify(input),
    signal: ABORT_SIGNAL,
  });
  expect(request.status).toBe(201);
  const payment = (await request.json()) as typeof input & {
    id: string;
    status: string;
  };
  return payment;
}

export async function preparePayment(
  actions: ("process" | "approve" | "decline" | "cancel" | "refund")[] = [],
) {
  const payment = await createPayment();
  for (const action of actions) {
    const request = await fetch(`${API_URL}/payments/${payment.id}/${action}`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
  }
  return payment;
}
