import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer, retainCustomer } from "../customers/_helpers.ts";
import { createInvoice, headers, prepareInvoice } from "./_helpers.ts";

describe("[PATCH] /api/v1/invoices/:id", () => {
  it("should update the customer of a created invoice", async () => {
    const { invoice } = await createInvoice();
    const customer = await createCustomer();
    const request = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ customerId: customer.id }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    retainCustomer(customer.id);
    const response = await request.json();
    expect(response).toMatchObject({
      id: invoice.id,
      customerId: customer.id,
      paymentId: invoice.paymentId,
      amountInCents: invoice.amountInCents,
    });

    const detailsRequest = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse).toMatchObject({ customerId: customer.id });
  });

  it.each([{}, { customerId: "" }])(
    "should reject invalid input %j",
    async (input) => {
      const { invoice } = await createInvoice();
      const request = await fetch(`${API_URL}/invoices/${invoice.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify(input),
        signal: ABORT_SIGNAL,
      });
      expect(request.status).toBe(400);
      const response = await request.json();
      expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
    },
  );

  it("should ignore unknown fields when updating an invoice", async () => {
    const { invoice } = await createInvoice();

    const request = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ customerId: invoice.customerId, extra: true }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      id: invoice.id,
      customerId: invoice.customerId,
    });
    expect(response).not.toHaveProperty("extra");
  });

  it("should reject updating a processing invoice", async () => {
    const { invoice } = await prepareInvoice(["process"]);
    const request = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ customerId: invoice.customerId }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "BAD_REQUEST",
      code: 400,
      message: "Only created invoices can be updated.",
    });
  });

  it("should return 404 for a missing invoice", async () => {
    const id = `inv_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/invoices/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ customerId: "cus_missing" }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Invoice with ID ${id} was not found.`,
    });
  });
});
