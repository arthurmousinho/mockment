import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createInvoice, prepareInvoice } from "./_helpers.ts";

describe("[DELETE] /api/v1/invoices/:id", () => {
  it("should delete a created invoice and retain its event", async () => {
    const { invoice } = await createInvoice();
    const request = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(204);

    const detailsRequest = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(404);

    const eventsRequest = await fetch(
      `${API_URL}/events?search=${invoice.id}`,
      { signal: ABORT_SIGNAL },
    );
    expect(eventsRequest.status).toBe(200);
    const eventsResponse = await eventsRequest.json();
    expect(eventsResponse.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: "INVOICE_CREATED",
          resourceId: invoice.id,
        }),
      ]),
    );
  });

  it("should reject deleting a processing invoice", async () => {
    const { invoice } = await prepareInvoice(["process"]);
    const request = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "BAD_REQUEST",
      code: 400,
      message: "Only created invoices can be deleted.",
    });
  });

  it("should return 404 for a missing invoice", async () => {
    const id = `inv_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/invoices/${id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({ error: "NOT_FOUND", code: 404 });
  });
});
