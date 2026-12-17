import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createEvent } from "./_helpers.ts";

describe("[GET] /api/v1/events", () => {
  it.each(["event", "resource"])("should search by %s ID", async (field) => {
    const { eventId, payment } = await createEvent();
    const search = field === "event" ? eventId : payment.id;

    const request = await fetch(
      `${API_URL}/events?search=${search}&page=1&limit=1`,
      { signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      data: [
        {
          id: eventId,
          type: "PAYMENT_CREATED",
          resourceId: payment.id,
          payload: { id: payment.id },
        },
      ],
      pagination: { total: 1, page: 1, limit: 1 },
    });
  });

  it("should match event types case-insensitively with spaces", async () => {
    await createEvent();

    const request = await fetch(
      `${API_URL}/events?search=payment%20created&limit=10`,
      { signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response.data.length).toBeGreaterThan(0);
    expect(response.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "PAYMENT_CREATED" }),
      ]),
    );
    expect(
      response.data.every(
        (event: { type: string }) => event.type === "PAYMENT_CREATED",
      ),
    ).toBe(true);
  });

  it("should return an empty result for an unknown search", async () => {
    const search = `evt_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/events?search=${search}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({ data: [], pagination: { total: 0 } });
  });

  it.each(["page=0", "limit=101"])(
    "should reject invalid pagination %s",
    async (query) => {
      const request = await fetch(`${API_URL}/events?${query}`, {
        signal: ABORT_SIGNAL,
      });
      expect(request.status).toBe(400);

      const response = await request.json();
      expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
    },
  );
});
