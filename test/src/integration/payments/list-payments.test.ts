import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createPayment } from "./_helpers.ts";

describe("[GET] /api/v1/payments", () => {
  it.each(["id", "description", "externalId", "idempotencyKey"] as const)(
    "should search by %s",
    async (field) => {
      const payment = await createPayment();

      const request = await fetch(
        `${API_URL}/payments?search=${encodeURIComponent(payment[field])}&page=1&limit=1`,
        { signal: ABORT_SIGNAL },
      );
      expect(request.status).toBe(200);

      const response = await request.json();
      expect(response).toMatchObject({
        data: [{ id: payment.id, status: "CREATED" }],
        pagination: { page: 1, limit: 1, total: 1 },
      });
    },
  );

  it("should reject invalid pagination", async () => {
    const request = await fetch(`${API_URL}/payments?page=0`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
