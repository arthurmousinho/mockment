import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createPayment } from "./_helpers.ts";

describe("[GET] /api/v1/payments/:id", () => {
  it("should return payment details and events", async () => {
    const payment = await createPayment();

    const request = await fetch(`${API_URL}/payments/${payment.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      id: payment.id,
      amountInCents: payment.amountInCents,
      status: "CREATED",
      checkoutId: null,
      checkoutLink: null,
      events: [
        {
          id: expect.stringMatching(/^evt_/),
          type: "PAYMENT_CREATED",
          createdAt: expect.any(String),
        },
      ],
    });
  });

  it("should return 404 for a missing payment", async () => {
    const id = `pay_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/payments/${id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Payment with ID ${id} was not found.`,
    });
  });
});
