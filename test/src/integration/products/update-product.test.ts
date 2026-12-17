import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createProduct } from "./_helpers.ts";

describe("[PATCH] /api/v1/products/:id", () => {
  it("should update supplied fields, clear the description and preserve other fields", async () => {
    const product = await createProduct();

    const request = await fetch(`${API_URL}/products/${product.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Updated product",
        description: "",
        priceInCents: 2000,
      }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      id: product.id,
      name: "Updated product",
      description: "",
      priceInCents: 2000,
      currency: product.currency,
      externalId: product.externalId,
      enabled: true,
    });

    const getRequest = await fetch(`${API_URL}/products/${product.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(getRequest.status).toBe(200);

    const getResponse = await getRequest.json();
    expect(getResponse).toMatchObject({
      id: product.id,
      name: "Updated product",
      description: "",
      priceInCents: 2000,
    });
  });

  it("should allow retaining the same external ID", async () => {
    const product = await createProduct();

    const request = await fetch(`${API_URL}/products/${product.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ externalId: product.externalId }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      id: product.id,
      externalId: product.externalId,
    });
  });

  it("should reject another product's external ID without changing the product", async () => {
    const product = await createProduct();
    const other = await createProduct();

    const request = await fetch(`${API_URL}/products/${product.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ externalId: other.externalId }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(409);

    const response = await request.json();
    expect(response).toMatchObject({ error: "CONFLICT", code: 409 });

    const getRequest = await fetch(`${API_URL}/products/${product.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(getRequest.status).toBe(200);

    const getResponse = await getRequest.json();
    expect(getResponse).toMatchObject({ externalId: product.externalId });
  });

  it.each([
    {},
    { priceInCents: -1 },
    { currency: "INVALID" },
    { unknown: true },
  ])("should reject invalid update %j", async (input) => {
    const product = await createProduct();

    const request = await fetch(`${API_URL}/products/${product.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });

  it("should return 404 for a missing product", async () => {
    const id = `prd_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/products/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Updated" }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Product with ID ${id} was not found.`,
    });
  });
});
