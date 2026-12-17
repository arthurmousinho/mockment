import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer } from "./_helpers.ts";

describe("[GET] /api/v1/customers", () => {
  it.each(["id", "name", "email", "phone", "document", "externalId"] as const)(
    "should search by %s",
    async (field) => {
      const customer = await createCustomer();

      const request = await fetch(
        `${API_URL}/customers?search=${encodeURIComponent(customer[field])}`,
        { signal: ABORT_SIGNAL },
      );
      expect(request.status).toBe(200);

      const response = await request.json();
      expect(response).toMatchObject({
        data: [customer],
        pagination: { total: 1 },
      });
    },
  );

  it("should reject invalid pagination", async () => {
    const request = await fetch(`${API_URL}/customers?page=0`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
