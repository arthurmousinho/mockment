import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createDelivery, deliveryUrl } from "./_helpers.ts";

describe("[POST] /api/v1/webhooks/deliveries/:id/retry", () => {
  it("should create a new signed delivery for the same event", async () => {
    const { endpoint, payment, delivery, received } = await createDelivery();

    const request = await fetch(`${deliveryUrl}/${delivery.id}/retry`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    expect(response).toMatchObject({
      id: expect.stringMatching(/^wdel_/),
      endpointId: endpoint.id,
      eventId: delivery.eventId,
      status: "SUCCESS",
      statusCode: 204,
      error: null,
      deliveredAt: expect.any(String),
    });
    expect(response.id).not.toBe(delivery.id);
    expect(received).toHaveLength(2);
    expect(received[1]!.body).toBe(received[0]!.body);
    expect(JSON.parse(received[1]!.body)).toMatchObject({
      id: delivery.eventId,
      type: "PAYMENT_CREATED",
      data: { id: payment.id },
    });
    expect(received[1]!.signature).toBe(
      createHmac("sha256", endpoint.secret)
        .update(received[1]!.body)
        .digest("hex"),
    );

    const listRequest = await fetch(`${deliveryUrl}/endpoint/${endpoint.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(listRequest.status).toBe(200);

    const listResponse = await listRequest.json();
    expect(listResponse.pagination.total).toBe(2);
    expect(listResponse.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: delivery.id }),
        expect.objectContaining({ id: response.id }),
      ]),
    );
  });

  it("should record a failed attempt when the receiver returns an error", async () => {
    const { endpoint, delivery } = await createDelivery(503);
    expect(delivery).toMatchObject({
      status: "FAILED",
      statusCode: 503,
      error: "Request returned status 503",
    });

    const request = await fetch(`${deliveryUrl}/${delivery.id}/retry`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    expect(response).toMatchObject({
      endpointId: endpoint.id,
      eventId: delivery.eventId,
      status: "FAILED",
      statusCode: 503,
      error: "Request returned status 503",
    });
    expect(response.id).not.toBe(delivery.id);
  });

  it("should reject retrying a delivery for a disabled endpoint", async () => {
    const { endpoint, delivery } = await createDelivery();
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

    const request = await fetch(`${deliveryUrl}/${delivery.id}/retry`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "BAD_REQUEST",
      code: 400,
      message: "Webhook endpoint is disabled.",
    });

    const listRequest = await fetch(`${deliveryUrl}/endpoint/${endpoint.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(listRequest.status).toBe(200);

    const listResponse = await listRequest.json();
    expect(listResponse.pagination.total).toBe(1);
  });

  it("should return 404 for a missing delivery", async () => {
    const id = `wdel_${crypto.randomUUID()}`;

    const request = await fetch(`${deliveryUrl}/${id}/retry`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Webhook delivery with ID ${id} was not found.`,
    });
  });
});
