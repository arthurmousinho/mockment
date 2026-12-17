import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { clockUrl, preserveClock, setClock } from "./_helpers.ts";

describe("[POST] /api/v1/virtual-clock/reset", () => {
  it("should reset the clock to the current real time", async () => {
    await preserveClock();
    await setClock("2001-01-01T00:00:00.000Z");
    const before = Date.now();
    const request = await fetch(`${clockUrl}/reset`, {
      method: "POST",
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(201);
    const response = await request.json();
    const after = Date.now();
    expect(Date.parse(response.currentDateTime)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(response.currentDateTime)).toBeLessThanOrEqual(after);
  });
});
