import { afterEach, expect } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";

const ids = new Set<string>();

export async function createApiKey() {
  const request = await fetch(`${API_URL}/api-keys`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name: `Integration ${crypto.randomUUID()}` }),
    signal: ABORT_SIGNAL,
  });
  expect(request.status).toBe(201);
  const key = (await request.json()) as {
    id: string;
    name: string;
    rawKey: string;
  };
  ids.add(key.id);
  return key;
}

export function trackKey(id: string) {
  ids.add(id);
}

export async function authenticate(rawKey: string) {
  return fetch(`${API_URL}/payments`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${rawKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      amountInCents: 100,
      currency: "BRL",
      method: "PIX",
      customerId: "cus_missing_integration_test",
    }),
    signal: ABORT_SIGNAL,
  });
}

afterEach(async () => {
  for (const id of ids) {
    const request = await fetch(`${API_URL}/api-keys/${id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect([204, 404]).toContain(request.status);
    ids.delete(id);
  }
});
