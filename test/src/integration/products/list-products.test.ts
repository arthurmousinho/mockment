import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createProduct } from "./_helpers.ts";

describe("[GET] /api/v1/products", () => {
  it.each(["id", "name", "description", "externalId"] as const)(
    "should search by %s",
    async (field) => {
      const product = await createProduct();

      const request = await fetch(
        `${API_URL}/products?search=${encodeURIComponent(product[field])}`,
        { signal: ABORT_SIGNAL },
      );
      expect(request.status).toBe(200);

      const response = await request.json();
      expect(response).toMatchObject({
        data: [product],
        pagination: { total: 1 },
      });
    },
  );

  it("should reject invalid pagination", async () => {
    const request = await fetch(`${API_URL}/products?page=0`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
