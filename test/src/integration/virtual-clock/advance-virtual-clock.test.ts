import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { clockUrl, headers, preserveClock, setClock } from "./_helpers.ts";

describe("[POST] /api/v1/virtual-clock/advance", () => {
  it("should advance the virtual time by the requested units", async () => {
    await preserveClock();
    await setClock("2001-01-01T00:00:00.000Z");
    const request = await fetch(`${clockUrl}/advance`, {
      method: "POST",
      headers,
      body: JSON.stringify({ days: 1, hours: 2, minutes: 3 }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);
    const response = await request.json();
    expect(response).toMatchObject({
      currentDateTime: "2001-01-02T02:03:00.000Z",
      processedSubscriptions: expect.any(Number),
      paymentsCreated: expect.any(Number),
    });
    const getRequest = await fetch(clockUrl, { signal: ABORT_SIGNAL });
    expect(getRequest.status).toBe(200);
    const getResponse = await getRequest.json();
    expect(getResponse).toMatchObject({
      currentDateTime: response.currentDateTime,
    });
  });

  it("should reject nonnumeric units", async () => {
    const request = await fetch(`${clockUrl}/advance`, {
      method: "POST",
      headers,
      body: JSON.stringify({ days: "invalid" }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(400);
    const response = await request.json();
    expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
  });
});
