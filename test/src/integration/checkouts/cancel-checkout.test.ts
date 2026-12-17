import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCheckout } from "./_helpers.ts";

describe("[PATCH] /api/v1/checkouts/:id/cancel", () => {
  it("should cancel an open checkout and emit an event", async () => {
    const checkout = await createCheckout();
    const request = await fetch(`${API_URL}/checkouts/${checkout.id}/cancel`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({ id: checkout.id, status: "CANCELED" });
    const detailsRequest = await fetch(`${API_URL}/checkouts/${checkout.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "CHECKOUT_CANCELED" }),
      ]),
    );
  });
  it("should reject repeated cancellation", async () => {
    const checkout = await createCheckout();
    const cancelRequest = await fetch(
      `${API_URL}/checkouts/${checkout.id}/cancel`,
      { method: "PATCH", signal: ABORT_SIGNAL },
    );
    expect(cancelRequest.status).toBe(200);
    const request = await fetch(`${API_URL}/checkouts/${checkout.id}/cancel`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(422);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "UNPROCESSABLE_ENTITY",
      code: 422,
    });
  });
  it("should return 404 for a missing checkout", async () => {
    const id = `chk_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/checkouts/${id}/cancel`, {
      method: "PATCH",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });
});
