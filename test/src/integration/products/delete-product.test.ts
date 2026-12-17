import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createProduct } from "./_helpers.ts";

describe("[DELETE] /api/v1/products/:id", () => {
  it("should delete a product", async () => {
    const product = await createProduct();

    const request = await fetch(`${API_URL}/products/${product.id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(204);

    const getRequest = await fetch(`${API_URL}/products/${product.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(getRequest.status).toBe(404);

    const getResponse = await getRequest.json();
    expect(getResponse).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });

  it("should return 404 for a missing product", async () => {
    const id = `prd_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/products/${id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Product with ID ${id} was not found.`,
    });
  });
});
