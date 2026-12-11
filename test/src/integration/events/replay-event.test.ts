import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createEvent } from "./_helpers.ts";

describe("[POST] /api/v1/events/:id/replay", () => {
  it("should replay the original event and create a signed delivery without creating another event", async () => {
    const { endpoint, payment, delivery, eventId, received } =
      await createEvent();
    const eventRequest = await fetch(`${API_URL}/events/${eventId}`, {
      signal: ABORT_SIGNAL,
    });
    expect(eventRequest.status).toBe(200);
    const event = await eventRequest.json();

    const request = await fetch(`${API_URL}/events/${eventId}/replay`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toEqual(event);
    expect(received).toHaveLength(2);
    expect(received[1]!.body).toBe(received[0]!.body);
    expect(JSON.parse(received[1]!.body)).toMatchObject({
      id: eventId,
      type: "PAYMENT_CREATED",
      createdAt: event.createdAt,
      data: { id: payment.id },
    });
    expect(received[1]!.signature).toBe(
      createHmac("sha256", endpoint.secret)
        .update(received[1]!.body)
        .digest("hex"),
    );

    const deliveriesRequest = await fetch(
      `${API_URL}/webhooks/deliveries/endpoint/${endpoint.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(deliveriesRequest.status).toBe(200);

    const deliveriesResponse = await deliveriesRequest.json();
    expect(deliveriesResponse.pagination.total).toBe(2);
    expect(deliveriesResponse.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: delivery.id, eventId }),
        expect.objectContaining({
          id: expect.not.stringMatching(`^${delivery.id}$`),
          eventId,
          status: "SUCCESS",
          statusCode: 204,
        }),
      ]),
    );

    const listRequest = await fetch(`${API_URL}/events?search=${eventId}`, {
      signal: ABORT_SIGNAL,
    });
    expect(listRequest.status).toBe(200);

    const listResponse = await listRequest.json();
    expect(listResponse).toMatchObject({
      data: [{ id: eventId }],
      pagination: { total: 1 },
    });
  });

  it("should record a failed delivery and still return the event", async () => {
    const { endpoint, eventId, delivery } = await createEvent(503);

    const request = await fetch(`${API_URL}/events/${eventId}/replay`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({ id: eventId, type: "PAYMENT_CREATED" });

    const listRequest = await fetch(
      `${API_URL}/webhooks/deliveries/endpoint/${endpoint.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(listRequest.status).toBe(200);

    const listResponse = await listRequest.json();
    expect(listResponse.pagination.total).toBe(2);
    expect(listResponse.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: expect.not.stringMatching(`^${delivery.id}$`),
          eventId,
          status: "FAILED",
          statusCode: 503,
          error: "Request returned status 503",
        }),
      ]),
    );
  });

  it("should not deliver to a disabled endpoint", async () => {
    const { endpoint, eventId, received } = await createEvent();
    const toggleRequest = await fetch(
      `${API_URL}/webhooks/endpoints/${endpoint.id}/toggle`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled: false }),
        signal: ABORT_SIGNAL,
      },
    );
    expect(toggleRequest.status).toBe(200);

    const request = await fetch(`${API_URL}/events/${eventId}/replay`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({ id: eventId });
    expect(received).toHaveLength(1);

    const listRequest = await fetch(
      `${API_URL}/webhooks/deliveries/endpoint/${endpoint.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(listRequest.status).toBe(200);

    const listResponse = await listRequest.json();
    expect(listResponse.pagination.total).toBe(1);
  });

  it("should return 404 for a missing event", async () => {
    const id = `evt_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/events/${id}/replay`, {
      method: "POST",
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
