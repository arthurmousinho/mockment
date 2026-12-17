import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer, customerFixture, trackCustomer } from "./_helpers.ts";

describe("[POST] /api/v1/customers", () => {
  it("should create a customer and persist its fields", async () => {
    const input = customerFixture();

    const request = await fetch(`${API_URL}/customers`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);

    const response = await request.json();
    trackCustomer(response.id);
    expect(response).toMatchObject({
      ...input,
      id: expect.stringMatching(/^cus_/),
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    });

    const getRequest = await fetch(`${API_URL}/customers/${response.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(getRequest.status).toBe(200);

    const getResponse = await getRequest.json();
    expect(getResponse).toMatchObject({ ...input, id: response.id });
  });

  it.each([
    { name: "" },
    { email: "invalid" },
    { phone: "" },
    { document: "" },
    { externalId: "" },
  ])("should reject invalid input %j", async (invalid) => {
    const request = await fetch(`${API_URL}/customers`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...customerFixture(), ...invalid }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });

  it.each(["email", "document", "externalId"] as const)(
    "should reject a duplicate %s",
    async (field) => {
      const customer = await createCustomer();
      const input = { ...customerFixture(), [field]: customer[field] };

      const request = await fetch(`${API_URL}/customers`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(input),
        signal: ABORT_SIGNAL,
      });
      expect(request.status).toBe(409);

      const response = await request.json();
      expect(response).toMatchObject({ error: "CONFLICT", code: 409 });
    },
  );
});
