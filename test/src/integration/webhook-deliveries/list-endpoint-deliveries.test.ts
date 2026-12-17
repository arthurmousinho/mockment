import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { createDelivery, deliveryUrl } from "./_helpers.ts";

describe("[GET] /api/v1/webhooks/deliveries/endpoint/:endpointId", () => {
  it("should list only deliveries for the requested endpoint", async () => {
    const first = await createDelivery();
    const second = await createDelivery();

    const request = await fetch(
      `${deliveryUrl}/endpoint/${second.endpoint.id}?page=1&limit=1`,
      { signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      data: [
        {
          id: second.delivery.id,
          endpointId: second.endpoint.id,
          eventId: second.delivery.eventId,
        },
      ],
      pagination: { page: 1, limit: 1, total: 1 },
    });
    expect(response.data).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: first.delivery.id }),
      ]),
    );
  });

  it("should return 404 for a missing endpoint", async () => {
    const id = `whk_${crypto.randomUUID()}`;

    const request = await fetch(`${deliveryUrl}/endpoint/${id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Webhook endpoint with ID ${id} was not found.`,
    });
  });

  it("should reject invalid pagination", async () => {
    const { endpoint } = await createDelivery();

    const request = await fetch(
      `${deliveryUrl}/endpoint/${endpoint.id}?limit=0`,
      { signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
