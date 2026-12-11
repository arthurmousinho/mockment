import { describe, expect, it } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createPayment, paymentFixture } from "./_helpers.ts";

describe("[POST] /api/v1/payments", () => {
  it("should create a payment and emit a creation event", async () => {
    const key = await createApiKey();
    const input = paymentFixture();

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

    const response = await request.json();
    expect(response).toMatchObject({
      ...input,
      id: expect.stringMatching(/^pay_/),
      status: "CREATED",
      customerId: null,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });

    const detailsRequest = await fetch(`${API_URL}/payments/${response.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);

    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse).toMatchObject({
      id: response.id,
      events: [{ type: "PAYMENT_CREATED", id: expect.stringMatching(/^evt_/) }],
    });
  });

  it("should require a valid API key", async () => {
    const request = await fetch(`${API_URL}/payments`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: "Bearer invalid",
      },
      body: JSON.stringify(paymentFixture()),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(401);

    const response = await request.json();
    expect(response).toMatchObject({ error: "UNAUTHORIZED", code: 401 });
  });

  it.each([
    { amountInCents: 0 },
    { amountInCents: -1 },
    { amountInCents: 1.5 },
    { currency: "INVALID" },
    { method: "INVALID" },
    { customerId: "" },
  ])("should reject invalid input %j", async (invalid) => {
    const key = await createApiKey();

    const request = await fetch(`${API_URL}/payments`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${key.rawKey}`,
      },
      body: JSON.stringify({ ...paymentFixture(), ...invalid }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });

  it("should return 404 for a missing customer", async () => {
    const key = await createApiKey();
    const customerId = `cus_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/payments`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${key.rawKey}`,
      },
      body: JSON.stringify({ ...paymentFixture(), customerId }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Customer with ID ${customerId} was not found.`,
    });
  });

  it("should reject a duplicate external ID", async () => {
    const payment = await createPayment();
    const key = await createApiKey();

    const request = await fetch(`${API_URL}/payments`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${key.rawKey}`,
      },
      body: JSON.stringify({
        ...paymentFixture(),
        externalId: payment.externalId,
      }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(409);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "CONFLICT",
      code: 409,
      message: `Payment with external ID ${payment.externalId} already created.`,
    });
  });

  it("should return the existing payment for a repeated idempotency key without creating a second event", async () => {
    const payment = await createPayment();
    const key = await createApiKey();

    const request = await fetch(`${API_URL}/payments`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${key.rawKey}`,
      },
      body: JSON.stringify({
        ...paymentFixture(),
        amountInCents: 9999,
        idempotencyKey: payment.idempotencyKey,
      }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    expect(response).toMatchObject({
      id: payment.id,
      amountInCents: payment.amountInCents,
      externalId: payment.externalId,
    });

    const detailsRequest = await fetch(`${API_URL}/payments/${payment.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);

    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.events).toHaveLength(1);
    expect(detailsResponse.events[0]).toMatchObject({
      type: "PAYMENT_CREATED",
    });
  });
});
