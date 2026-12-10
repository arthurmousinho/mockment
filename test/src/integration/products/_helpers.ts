import { afterEach, expect } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";

const ids = new Set<string>();

export function productFixture() {
  const unique = crypto.randomUUID();
  return {
    name: `Product ${unique}`,
    description: `Description ${unique}`,
    externalId: `ext-${unique}`,
    priceInCents: 1250,
    currency: "BRL",
  };
}

export function trackProduct(id: string) {
  ids.add(id);
}

export async function createProduct() {
  const input = productFixture();

  const request = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
    signal: ABORT_SIGNAL,
  });
  expect(request.status).toBe(201);

  const product = (await request.json()) as typeof input & {
    id: string;
    enabled: boolean;
  };
  trackProduct(product.id);
  return product;
}

afterEach(async () => {
  for (const id of ids) {
    const request = await fetch(`${API_URL}/products/${id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect([204, 404]).toContain(request.status);
    ids.delete(id);
  }
});
