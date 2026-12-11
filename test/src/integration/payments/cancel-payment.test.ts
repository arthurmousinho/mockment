import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { preparePayment } from "./_helpers.ts";

describe("[PATCH] /api/v1/payments/:id/cancel", () => {
  it("should change a CREATED payment to CANCELED and emit an event", async () => {
    const payment = await preparePayment([]);

    const request = await fetch(`${API_URL}/payments/${payment.id}/cancel`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({ id: payment.id, status: "CANCELED" });

    const detailsRequest = await fetch(`${API_URL}/payments/${payment.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);

    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.status).toBe("CANCELED");
    expect(detailsResponse.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "PAYMENT_CANCELED" }),
      ]),
    );
  });

  it("should change a APPROVED payment to CANCELED and emit an event", async () => {
    const payment = await preparePayment(["process", "approve"]);

    const request = await fetch(`${API_URL}/payments/${payment.id}/cancel`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({ id: payment.id, status: "CANCELED" });

    const detailsRequest = await fetch(`${API_URL}/payments/${payment.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);

    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.status).toBe("CANCELED");
    expect(detailsResponse.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "PAYMENT_CANCELED" }),
      ]),
    );
  });

  it("should reject a transition from PROCESSING without emitting an event", async () => {
    const payment = await preparePayment(["process"]);
    const beforeRequest = await fetch(`${API_URL}/payments/${payment.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(beforeRequest.status).toBe(200);
    const beforeResponse = await beforeRequest.json();

    const request = await fetch(`${API_URL}/payments/${payment.id}/cancel`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "BAD_REQUEST",
      code: 400,
      message: "Cannot change payment status from PROCESSING to CANCELED.",
    });

    const detailsRequest = await fetch(`${API_URL}/payments/${payment.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);

    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.status).toBe("PROCESSING");
    expect(detailsResponse.events).toHaveLength(beforeResponse.events.length);
  });

  it("should return 404 for a missing payment", async () => {
    const id = `pay_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/payments/${id}/cancel`, {
      method: "PATCH",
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
