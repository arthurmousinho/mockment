import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer } from "./_helpers.ts";

describe("[GET] /api/v1/customers/:id", () => {
  it("should return the requested customer", async () => {
    const customer = await createCustomer();

    const request = await fetch(`${API_URL}/customers/${customer.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject(customer);
  });

  it("should return 404 for a missing customer", async () => {
    const id = `cus_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/customers/${id}`, {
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
