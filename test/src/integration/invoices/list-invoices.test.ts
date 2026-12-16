import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createInvoice } from "./_helpers.ts";

describe("[GET] /api/v1/invoices", () => {
  it.each(["invoice", "payment", "name", "document"])(
    "should search by %s",
    async (field) => {
      const { invoice, payment, customer } = await createInvoice();
      const search = {
        invoice: invoice.id,
        payment: payment.id,
        name: customer.name,
        document: customer.document,
      }[field]!;
      const request = await fetch(
        `${API_URL}/invoices?search=${encodeURIComponent(search)}&page=1&limit=1`,
        { signal: ABORT_SIGNAL },
      );
      expect(request.status).toBe(200);
      const response = await request.json();
      expect(response).toMatchObject({
        data: [
          { id: invoice.id, paymentId: payment.id, customerId: customer.id },
        ],
        pagination: { page: 1, limit: 1, total: 1 },
      });
    },
  );

  it("should reject invalid pagination", async () => {
    const request = await fetch(`${API_URL}/invoices?page=0`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
