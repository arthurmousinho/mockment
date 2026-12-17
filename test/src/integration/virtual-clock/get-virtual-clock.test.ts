import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { clockUrl } from "./_helpers.ts";

describe("[GET] /api/v1/virtual-clock", () => {
  it("should return the current virtual date as an ISO timestamp", async () => {
    const request = await fetch(clockUrl, { signal: ABORT_SIGNAL });
    expect(request.status).toBe(200);
    const response = await request.json();
    expect(new Date(response.currentDateTime).toISOString()).toBe(
      response.currentDateTime,
    );
  });
});
