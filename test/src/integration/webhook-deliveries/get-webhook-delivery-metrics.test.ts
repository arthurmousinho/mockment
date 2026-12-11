import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createDelivery, deliveryUrl } from "./_helpers.ts";

describe("[GET] /api/v1/webhooks/deliveries/metrics", () => {
  it("should include successful and failed attempts in the metrics", async () => {
    const baselineRequest = await fetch(`${deliveryUrl}/metrics`, {
      signal: ABORT_SIGNAL,
    });
    expect(baselineRequest.status).toBe(200);
    const baseline = await baselineRequest.json();
    const first = await createDelivery();
    const disableRequest = await fetch(
      `${API_URL}/webhooks/endpoints/${first.endpoint.id}/toggle`,
      {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled: false }),
        signal: ABORT_SIGNAL,
      },
    );
    expect(disableRequest.status).toBe(200);
    await createDelivery(503);

    const request = await fetch(`${deliveryUrl}/metrics`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response.totalDeliveries).toBe(baseline.totalDeliveries + 2);
    expect(response.countByStatus.SUCCESS).toBe(
      baseline.countByStatus.SUCCESS + 1,
    );
    expect(response.countByStatus.FAILED).toBe(
      baseline.countByStatus.FAILED + 1,
    );
    expect(response.countByStatus.PENDING).toBe(baseline.countByStatus.PENDING);
    expect(response.successRate).toBe(
      (response.countByStatus.SUCCESS / response.totalDeliveries) * 100,
    );
    expect(response.deliveredToday).toBeGreaterThanOrEqual(1);
    expect(response.minuteReport).toHaveLength(10);
    expect(response.minuteReport.at(-1)).toMatchObject({
      minute: expect.any(String),
      PENDING: expect.any(Number),
      SUCCESS: expect.any(Number),
      FAILED: expect.any(Number),
    });
  });
});
