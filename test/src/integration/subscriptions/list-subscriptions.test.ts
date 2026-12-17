import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createSubscription } from "./_helpers.ts";

describe("[GET] /api/v1/subscriptions", () => {
  it.each(["id", "description"] as const)(
    "should search by %s",
    async (field) => {
      const subscription = await createSubscription();

      const request = await fetch(
        `${API_URL}/subscriptions?search=${encodeURIComponent(subscription[field])}&page=1&limit=1`,
        { signal: ABORT_SIGNAL },
      );
      expect(request.status).toBe(200);
      const response = await request.json();
      expect(response).toMatchObject({
        data: [{ id: subscription.id, status: "PENDING" }],
        pagination: { total: 1, page: 1, limit: 1 },
      });
    },
  );

  it("should reject invalid pagination", async () => {
    const request = await fetch(`${API_URL}/subscriptions?page=0`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
