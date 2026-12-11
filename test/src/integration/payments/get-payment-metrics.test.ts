import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createPayment, paymentFixture } from "./_helpers.ts";

describe("[GET] /api/v1/payments/metrics/:currency", () => {
  it("should include payments in the selected currency and current status", async () => {
    const baselineRequest = await fetch(`${API_URL}/payments/metrics/EUR`, {
      signal: ABORT_SIGNAL,
    });
    expect(baselineRequest.status).toBe(200);
    const baseline = await baselineRequest.json();
    const payment = await createPayment({
      ...paymentFixture(),
      currency: "EUR",
      method: "CARD",
      amountInCents: 2500,
    });
    const processRequest = await fetch(
      `${API_URL}/payments/${payment.id}/process`,
      { method: "PATCH", signal: ABORT_SIGNAL },
    );
    expect(processRequest.status).toBe(200);
    const approveRequest = await fetch(
      `${API_URL}/payments/${payment.id}/approve`,
      { method: "PATCH", signal: ABORT_SIGNAL },
    );
    expect(approveRequest.status).toBe(200);
    await createPayment({ ...paymentFixture(), currency: "USD" });

    const request = await fetch(`${API_URL}/payments/metrics/EUR`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response.totalTransactions).toBe(baseline.totalTransactions + 1);
    expect(response.totalPaymentVolume).toBe(
      baseline.totalPaymentVolume + 2500,
    );
    expect(response.approvedVolume).toBe(baseline.approvedVolume + 2500);
    expect(response.countByStatus.APPROVED).toBe(
      baseline.countByStatus.APPROVED + 1,
    );
    expect(response.countByMethod.CARD).toBe(baseline.countByMethod.CARD + 1);
    expect(response.approvalRate).toBe(
      (response.countByStatus.APPROVED / response.totalTransactions) * 100,
    );
    expect(response.averageTicket).toBe(
      response.approvedVolume / response.countByStatus.APPROVED,
    );
    expect(response.hourlyReport).toHaveLength(8);
    expect(response.hourlyReport.at(-1)).toMatchObject({
      hour: expect.any(String),
      statuses: {
        APPROVED: { count: expect.any(Number), volume: expect.any(Number) },
      },
    });
  });

  it("should reject an invalid currency", async () => {
    const request = await fetch(`${API_URL}/payments/metrics/INVALID`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);

    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
