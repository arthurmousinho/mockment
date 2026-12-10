import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createProduct, productFixture, trackProduct } from "./_helpers.ts";

describe("[POST] /api/v1/products", () => {
  it("should create an enabled product and persist its fields", async () => {
    const input = productFixture();

    const request = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    trackProduct(response.id);
    expect(response).toMatchObject({
      ...input,
      id: expect.stringMatching(/^prd_/),
      enabled: true,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });

    const getRequest = await fetch(`${API_URL}/products/${response.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(getRequest.status).toBe(200);

    const getResponse = await getRequest.json();
    expect(getResponse).toMatchObject({
      ...input,
      id: response.id,
      enabled: true,
    });
  });

  it("should default an omitted description to null and allow a zero price", async () => {
    const { description: _description, ...input } = productFixture();

    const request = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...input, priceInCents: 0 }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    trackProduct(response.id);
    expect(response).toMatchObject({
      description: null,
      priceInCents: 0,
      enabled: true,
    });
  });

  it.each([
    { name: "" },
    { externalId: "" },
    { priceInCents: -1 },
    { priceInCents: 1.5 },
    { priceInCents: 2147483648 },
    { currency: "INVALID" },
  ])("should reject invalid input %j", async (invalid) => {
    const input = { ...productFixture(), ...invalid };

    const request = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });

  it("should reject a duplicate external ID", async () => {
    const product = await createProduct();
    const input = { ...productFixture(), externalId: product.externalId };

    const request = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(409);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "CONFLICT",
      code: 409,
      message: `Product with external ID ${product.externalId} already created.`,
    });
  });
});
