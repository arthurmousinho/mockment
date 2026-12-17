import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer } from "./_helpers.ts";

describe("[PATCH] /api/v1/customers/:id", () => {
  it("should update supplied fields and preserve the others", async () => {
    const customer = await createCustomer();

    const request = await fetch(`${API_URL}/customers/${customer.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Updated customer", phone: "123456" }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      id: customer.id,
      email: customer.email,
      document: customer.document,
      externalId: customer.externalId,
      name: "Updated customer",
      phone: "123456",
    });

    const getRequest = await fetch(`${API_URL}/customers/${customer.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(getRequest.status).toBe(200);

    const getResponse = await getRequest.json();
    expect(getResponse).toMatchObject({
      id: customer.id,
      name: "Updated customer",
      phone: "123456",
      email: customer.email,
    });
  });

  it("should allow retaining its own unique fields", async () => {
    const customer = await createCustomer();

    const request = await fetch(`${API_URL}/customers/${customer.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: customer.email,
        document: customer.document,
        externalId: customer.externalId,
      }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      id: customer.id,
      email: customer.email,
      document: customer.document,
      externalId: customer.externalId,
    });
  });

  it.each(["email", "document", "externalId"] as const)(
    "should reject another customer's %s",
    async (field) => {
      const customer = await createCustomer();
      const other = await createCustomer();

      const request = await fetch(`${API_URL}/customers/${customer.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ [field]: other[field] }),
        signal: ABORT_SIGNAL,
      });
      expect(request.status).toBe(409);

      const response = await request.json();
      expect(response).toMatchObject({ error: "CONFLICT", code: 409 });

      const getRequest = await fetch(`${API_URL}/customers/${customer.id}`, {
        signal: ABORT_SIGNAL,
      });
      expect(getRequest.status).toBe(200);

      const getResponse = await getRequest.json();
      expect(getResponse).toMatchObject({ [field]: customer[field] });
    },
  );

  it.each([{}, { email: "invalid" }, { unknown: "value" }])(
    "should reject invalid update %j",
    async (input) => {
      const customer = await createCustomer();

      const request = await fetch(`${API_URL}/customers/${customer.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
        signal: ABORT_SIGNAL,
      });
      expect(request.status).toBe(400);

      const response = await request.json();
      expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
    },
  );

  it("should return 404 for a missing customer", async () => {
    const id = `cus_${crypto.randomUUID()}`;

    const request = await fetch(`${API_URL}/customers/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Updated" }),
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
