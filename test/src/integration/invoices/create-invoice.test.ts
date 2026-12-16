import { describe, expect, it } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer, retainCustomer } from "../customers/_helpers.ts";
import {
  createPayment,
  paymentFixture,
  preparePayment,
} from "../payments/_helpers.ts";
import { createInvoice, headers, trackInvoice } from "./_helpers.ts";

describe("[POST] /api/v1/invoices", () => {
  it("should create an invoice for an approved payment and emit an event", async () => {
    const customer = await createCustomer();
    const payment = await preparePayment(["process", "approve"]);
    const key = await createApiKey();

    const request = await fetch(`${API_URL}/invoices`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify({ customerId: customer.id, paymentId: payment.id }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);
    const response = await request.json();
    trackInvoice(response.id, customer.id);
    expect(response).toMatchObject({
      id: expect.stringMatching(/^inv_/),
      customerId: customer.id,
      paymentId: payment.id,
      amountInCents: payment.amountInCents,
      currency: payment.currency,
      status: "CREATED",
      issuedAt: null,
    });

    const detailsRequest = await fetch(`${API_URL}/invoices/${response.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.events).toEqual([
      expect.objectContaining({
        type: "INVOICE_CREATED",
        id: expect.stringMatching(/^evt_/),
      }),
    ]);
  });

  it("should require authentication", async () => {
    const request = await fetch(`${API_URL}/invoices`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        customerId: "cus_missing",
        paymentId: "pay_missing",
      }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(401);
    const response = await request.json();
    expect(response).toMatchObject({ error: "UNAUTHORIZED", code: 401 });
  });

  it.each([
    {},
    { customerId: "", paymentId: "pay_x" },
    { customerId: "cus_x", paymentId: "" },
  ])("should reject invalid input %j", async (input) => {
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/invoices`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });

  it("should reject a payment that is not approved", async () => {
    const customer = await createCustomer();
    const payment = await createPayment();
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/invoices`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify({ customerId: customer.id, paymentId: payment.id }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(422);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "UNPROCESSABLE_ENTITY",
      code: 422,
      message: "Only approved payments can be used to create invoices.",
    });
  });

  it("should reject a duplicate non-canceled invoice", async () => {
    const { invoice } = await createInvoice();
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/invoices`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify({
        customerId: invoice.customerId,
        paymentId: invoice.paymentId,
      }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(409);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "CONFLICT",
      code: 409,
      message: "An valid invoice for this payment already exists.",
    });
  });

  it("should reject a customer that differs from the payment customer", async () => {
    const customer = await createCustomer();
    const other = await createCustomer();
    const input = { ...paymentFixture(), customerId: customer.id };
    const payment = await createPayment(input);
    retainCustomer(customer.id);
    for (const action of ["process", "approve"]) {
      const setupRequest = await fetch(
        `${API_URL}/payments/${payment.id}/${action}`,
        { method: "PATCH", signal: ABORT_SIGNAL },
      );
      expect(setupRequest.status).toBe(200);
    }
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/invoices`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify({ customerId: other.id, paymentId: payment.id }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(409);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "CONFLICT",
      code: 409,
      message: "The customer ID does not match the payment's customer ID.",
    });
  });

  it("should return 404 for a missing payment", async () => {
    const customer = await createCustomer();
    const paymentId = `pay_${crypto.randomUUID()}`;
    const key = await createApiKey();
    const request = await fetch(`${API_URL}/invoices`, {
      method: "POST",
      headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
      body: JSON.stringify({ customerId: customer.id, paymentId }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Payment with ID ${paymentId} was not found.`,
    });
  });
});
