import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCheckout } from "./_helpers.ts";

describe("[GET] /api/v1/checkouts/:id", () => {
  it("should return checkout details and events", async () => {
    const checkout = await createCheckout();
    const request = await fetch(`${API_URL}/checkouts/${checkout.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({
      id: checkout.id,
      status: "OPEN",
      items: [],
      events: [{ type: "CHECKOUT_CREATED" }],
    });
  });
  it("should return 404 for a missing checkout", async () => {
    const id = `chk_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/checkouts/${id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });
});
