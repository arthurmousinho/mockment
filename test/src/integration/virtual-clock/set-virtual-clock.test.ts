import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { clockUrl, headers, preserveClock } from "./_helpers.ts";

describe("[PUT] /api/v1/virtual-clock", () => {
  it("should set and persist the virtual time", async () => {
    await preserveClock();
    const currentDateTime = "2001-01-01T00:00:00.000Z";
    const request = await fetch(clockUrl, {
      method: "PUT",
      headers,
      body: JSON.stringify({ currentDateTime }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(response).toMatchObject({
      currentDateTime,
      processedSubscriptions: expect.any(Number),
      paymentsCreated: expect.any(Number),
    });
    const getRequest = await fetch(clockUrl, { signal: ABORT_SIGNAL });
    expect(getRequest.status).toBe(200);
    const getResponse = await getRequest.json();
    expect(getResponse).toMatchObject({ currentDateTime });
  });

  it.each([{}, { currentDateTime: "invalid" }])(
    "should reject invalid input %j",
    async (input) => {
      const request = await fetch(clockUrl, {
        method: "PUT",
        headers,
        body: JSON.stringify(input),
        signal: ABORT_SIGNAL,
      });
      expect(request.status).toBe(400);
      const response = await request.json();
      expect(response).toMatchObject({ error: "BAD_REQUEST", code: 400 });
    },
  );
});
