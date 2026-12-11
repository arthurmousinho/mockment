import { afterEach, expect } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";

const ids = new Set<string>();

export function customerFixture() {
  const unique = crypto.randomUUID();
  return {
    name: `Customer ${unique}`,
    email: `${unique}@example.com`,
    phone: `phone-${unique}`,
    document: `doc-${unique}`,
    externalId: `ext-${unique}`,
  };
}

export function trackCustomer(id: string) {
  ids.add(id);
}

export function retainCustomer(id: string) {
  ids.delete(id);
}

export async function createCustomer() {
  const input = customerFixture();

  const request = await fetch(`${API_URL}/customers`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
    signal: ABORT_SIGNAL,
  });
  expect(request.status).toBe(201);
  const customer = (await request.json()) as typeof input & { id: string };
  trackCustomer(customer.id);
  return customer;
}

afterEach(async () => {
  for (const id of ids) {
    const request = await fetch(`${API_URL}/customers/${id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect([204, 404]).toContain(request.status);
    ids.delete(id);
  }
});
