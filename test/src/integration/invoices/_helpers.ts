import { afterEach, expect } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer, retainCustomer } from "../customers/_helpers.ts";
import { preparePayment } from "../payments/_helpers.ts";

const invoices = new Set<string>();
export const headers = { "content-type": "application/json" };

export function trackInvoice(id: string, customerId: string) {
  invoices.add(id);
  retainCustomer(customerId);
}

export async function createInvoice() {
  const customer = await createCustomer();
  const payment = await preparePayment(["process", "approve"]);
  const key = await createApiKey();
  const request = await fetch(`${API_URL}/invoices`, {
    method: "POST",
    headers: { ...headers, authorization: `Bearer ${key.rawKey}` },
    body: JSON.stringify({ customerId: customer.id, paymentId: payment.id }),
    signal: ABORT_SIGNAL,
  });
  expect(request.status).toBe(201);
  const invoice = (await request.json()) as {
    id: string;
    customerId: string;
    paymentId: string;
    status: string;
    amountInCents: number;
    currency: string;
  };
  trackInvoice(invoice.id, customer.id);
  return { invoice, customer, payment };
}

export async function prepareInvoice(
  actions: ("process" | "issue" | "cancel")[] = [],
) {
  const fixture = await createInvoice();
  for (const action of actions) {
    const request = await fetch(
      `${API_URL}/invoices/${fixture.invoice.id}/${action}`,
      { method: "POST", signal: ABORT_SIGNAL },
    );
    expect(request.status).toBe(200);
  }
  return fixture;
}

afterEach(async () => {
  for (const id of invoices) {
    const request = await fetch(`${API_URL}/invoices/${id}`, {
      signal: ABORT_SIGNAL,
    });
    if (request.status === 404) {
      invoices.delete(id);
      continue;
    }
    expect(request.status).toBe(200);
    const response = await request.json();
    if (response.status === "CREATED") {
      const deleteRequest = await fetch(`${API_URL}/invoices/${id}`, {
        method: "DELETE",
        signal: ABORT_SIGNAL,
      });
      expect(deleteRequest.status).toBe(204);
    } else if (response.status !== "CANCELED") {
      const cancelRequest = await fetch(`${API_URL}/invoices/${id}/cancel`, {
        method: "POST",
        signal: ABORT_SIGNAL,
      });
      expect(cancelRequest.status).toBe(200);
    }
    invoices.delete(id);
  }
});
