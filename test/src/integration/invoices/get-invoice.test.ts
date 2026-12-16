import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createInvoice } from "./_helpers.ts";

describe("[GET] /api/v1/invoices/:id", () => {
  it("should return invoice details and events", async () => {
    const { invoice, customer, payment } = await createInvoice();
    const request = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({
      id: invoice.id,
      customerId: customer.id,
      paymentId: payment.id,
      status: "CREATED",
      events: [{ type: "INVOICE_CREATED", id: expect.stringMatching(/^evt_/) }],
    });
  });

  it("should return 404 for a missing invoice", async () => {
    const id = `inv_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/invoices/${id}`, {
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
