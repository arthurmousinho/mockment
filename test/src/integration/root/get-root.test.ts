import { describe, expect, it } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";

describe("[GET] /", () => {
  it("should return the API status and environment", async () => {
    const request = await fetch(new URL("/", API_URL), {
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);

    const response = await request.json();
    expect(response).toMatchObject({
      message: "Welcome to @mockment/api",
      env: "test",
      database: "mockment_test",
      status: "ok",
    });
    expect(typeof response.now).toBe("string");
    expect(new Date(response.now).toISOString()).toBe(response.now);
  });
});
