import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";
import { createCustomer } from "../customers/_helpers.ts";
import {
  activateSubscription,
  createSubscription,
  subscriptionFixture,
} from "./_helpers.ts";

describe("[GET] /api/v1/subscriptions/metrics/:currency", () => {
  it("should count subscriptions and normalize active recurring revenue by currency", async () => {
    const baselineRequest = await fetch(
      `${API_URL}/subscriptions/metrics/EUR`,
      { signal: ABORT_SIGNAL },
    );
    expect(baselineRequest.status).toBe(200);
    const baseline = await baselineRequest.json();
    const customer = await createCustomer();
    const subscription = await createSubscription({
      ...subscriptionFixture(customer.id),
      currency: "EUR",
      amountInCents: 2400,
      interval: "YEAR",
      intervalCount: 2,
    });
    await activateSubscription(subscription);

    const request = await fetch(`${API_URL}/subscriptions/metrics/EUR`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response.totalSubscriptions).toBe(baseline.totalSubscriptions + 1);
    expect(response.countByStatus.ACTIVE).toBe(
      baseline.countByStatus.ACTIVE + 1,
    );
    expect(response.mrr).toBeCloseTo(baseline.mrr + 100);
    expect(response.arr).toBeCloseTo(response.mrr * 12);
    expect(response.churnRate).toBe(
      (response.countByStatus.CANCELED / response.totalSubscriptions) * 100,
    );
  });

  it("should reject an invalid currency", async () => {
    const request = await fetch(`${API_URL}/subscriptions/metrics/INVALID`, {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
