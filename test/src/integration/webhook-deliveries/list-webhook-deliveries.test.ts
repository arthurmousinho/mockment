import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { createDelivery, deliveryUrl } from "./_helpers.ts";

describe("[GET] /api/v1/webhooks/deliveries", () => {
  it("should find a delivery by its ID with its endpoint URL", async () => {
    const { endpoint, delivery } = await createDelivery();

    const request = await fetch(
      `${deliveryUrl}?search=${delivery.id}&page=1&limit=1`,
      { signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      data: [
        {
          id: delivery.id,
          endpointId: endpoint.id,
          eventId: delivery.eventId,
          status: "SUCCESS",
          statusCode: 204,
          error: null,
          deliveredAt: expect.any(String),
          createdAt: expect.any(String),
          endpoint: { url: endpoint.url },
        },
      ],
      pagination: { total: 1, page: 1, limit: 1 },
    });
  });

  it("should search by event ID and endpoint URL", async () => {
    const { endpoint, delivery } = await createDelivery();

    for (const search of [delivery.eventId, endpoint.url]) {
      const request = await fetch(
        `${deliveryUrl}?search=${encodeURIComponent(search)}`,
        { signal: ABORT_SIGNAL },
      );
      expect(request.status).toBe(200);

      const response = await request.json();
      expect(response.data).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: delivery.id })]),
      );
    }
  });

  it("should reject invalid pagination", async () => {
    const request = await fetch(`${deliveryUrl}?page=0`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
