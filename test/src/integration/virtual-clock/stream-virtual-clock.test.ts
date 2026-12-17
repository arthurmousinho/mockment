import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL } from "../common.ts";
import { clockUrl } from "./_helpers.ts";

describe("[GET] /api/v1/virtual-clock/events", () => {
  it("should send the current time as a clock-tick event", async () => {
    const request = await fetch(`${clockUrl}/events`, { signal: ABORT_SIGNAL });
    expect(request.status).toBe(200);
    expect(request.headers.get("content-type")).toContain("text/event-stream");
    const reader = request.body!.getReader();
    try {
      const response = await reader.read();
      const text = new TextDecoder().decode(response.value);
      expect(text).toMatch(/event: clock-tick\ndata: "\d{4}-/);
    } finally {
      await reader.cancel();
    }
  });
});
