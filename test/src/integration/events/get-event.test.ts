import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createEvent } from "./_helpers.ts";

describe("[GET] /api/v1/events/:id", () => {
  it("should return the event and its stored payment payload", async () => {
    const { eventId, payment } = await createEvent();

    const request = await fetch(`${API_URL}/events/${eventId}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      id: eventId,
      type: "PAYMENT_CREATED",
      resourceId: payment.id,
      createdAt: expect.any(String),
      payload: {
        id: payment.id,
        amountInCents: 1234,
        currency: "BRL",
        method: "PIX",
        status: "CREATED",
      },
    });
  });

  it("should return 404 for a missing event", async () => {
    const id = `evt_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/events/${id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Event with ID ${id} was not found.`,
    });
  });
});
