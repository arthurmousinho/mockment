import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { prepareInvoice } from "./_helpers.ts";

describe("[POST] /api/v1/invoices/:id/process", () => {
  it("should move a CREATED invoice to PROCESSING and emit an event", async () => {
    const { invoice } = await prepareInvoice([]);

    const request = await fetch(`${API_URL}/invoices/${invoice.id}/process`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({ id: invoice.id, status: "PROCESSING" });

    const detailsRequest = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.status).toBe("PROCESSING");
    expect(detailsResponse.events).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "INVOICE_PROCESSING" }),
      ]),
    );
  });

  it("should reject a transition from PROCESSING without adding an event", async () => {
    const { invoice } = await prepareInvoice(["process"]);
    const beforeRequest = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(beforeRequest.status).toBe(200);
    const beforeResponse = await beforeRequest.json();

    const request = await fetch(`${API_URL}/invoices/${invoice.id}/process`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "BAD_REQUEST",
      code: 400,
      message: "Cannot change invoice status from PROCESSING to PROCESSING.",
    });

    const detailsRequest = await fetch(`${API_URL}/invoices/${invoice.id}`, {
      signal: ABORT_SIGNAL,
    });
    expect(detailsRequest.status).toBe(200);
    const detailsResponse = await detailsRequest.json();
    expect(detailsResponse.status).toBe("PROCESSING");
    expect(detailsResponse.events).toHaveLength(beforeResponse.events.length);
  });

  it("should return 404 for a missing invoice", async () => {
    const id = `inv_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/invoices/${id}/process`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `Invoice with ID ${id} was not found.`,
    });
  });
});
