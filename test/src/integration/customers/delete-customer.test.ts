import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer } from "./_helpers.ts";

describe("[DELETE] /api/v1/customers/:id", () => {
  it("should delete a customer", async () => {
    const customer = await createCustomer();

    const request = await fetch(`${API_URL}/customers/${customer.id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(204);

    const getRequest = await fetch(`${API_URL}/customers/${customer.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(getRequest.status).toBe(404);

    const getResponse = await getRequest.json();
    expect(getResponse).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });

  it("should return 404 for a missing customer", async () => {
    const id = `cus_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/customers/${id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);

    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Customer with ID ${id} was not found.`,
    });
  });
});
