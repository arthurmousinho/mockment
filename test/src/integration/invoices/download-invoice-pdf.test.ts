import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createInvoice, prepareInvoice } from "./_helpers.ts";

describe("[GET] /api/v1/invoices/:id/pdf", () => {
  it("should download the PDF for an issued invoice and remove it after cancellation", async () => {
    const { invoice } = await prepareInvoice(["process", "issue"]);

    const request = await fetch(`${API_URL}/invoices/${invoice.id}/pdf`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    expect(request.headers.get("content-type")).toMatch(/^application\/pdf/);
    expect(request.headers.get("content-disposition")).toBe(
      `attachment; filename="${invoice.id}.pdf"`,
    );
    const response = Buffer.from(await request.arrayBuffer());
    expect(response.subarray(0, 5).toString()).toBe("%PDF-");

    const cancelRequest = await fetch(
      `${API_URL}/invoices/${invoice.id}/cancel`,
      { method: "POST", signal: ABORT_SIGNAL },
    );
    expect(cancelRequest.status).toBe(200);

    const pdfRequest = await fetch(`${API_URL}/invoices/${invoice.id}/pdf`, {
      signal: ABORT_SIGNAL,
    });
    expect(pdfRequest.status).toBe(404);
    const pdfResponse = await pdfRequest.json();
    expect(pdfResponse).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `PDF for invoice with ID ${invoice.id} was not found.`,
    });
  });

  it("should return 404 if the invoice has not been issued", async () => {
    const { invoice } = await createInvoice();
    const request = await fetch(`${API_URL}/invoices/${invoice.id}/pdf`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(404);
    const response = await request.json();
    expect(response).toMatchObject({
      error: "NOT_FOUND",
      code: 404,
      message: `PDF for invoice with ID ${invoice.id} was not found.`,
    });
  });

  it("should return 404 for a missing invoice", async () => {
    const id = `inv_${crypto.randomUUID()}`;
    const request = await fetch(`${API_URL}/invoices/${id}/pdf`, {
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
