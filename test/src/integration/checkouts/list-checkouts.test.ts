import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCheckout } from "./_helpers.ts";

describe("[GET] /api/v1/checkouts", () => {
  it("should search by checkout ID", async () => {
    const checkout = await createCheckout();
    const request = await fetch(
      `${API_URL}/checkouts?search=${checkout.id}&page=1&limit=1`,
      { signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({
      data: [{ id: checkout.id, link: checkout.link }],
      pagination: { total: 1, page: 1, limit: 1 },
    });
  });
  it("should reject invalid pagination", async () => {
    const request = await fetch(`${API_URL}/checkouts?page=0`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
