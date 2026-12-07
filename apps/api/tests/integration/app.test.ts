import { expect, test } from "vitest";
import { createApp } from "../../src/app.ts";
import { prismaSingleton } from "../../src/config/prisma.ts";

test("GET / returns the API status", async () => {
  let app: Awaited<ReturnType<typeof createApp>> | undefined;

  try {
    app = await createApp();
    const response = await app.inject({ method: "GET", url: "/" });
    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(body).toEqual({
      message: "Welcome to @mockment/api",
      now: expect.any(String),
      status: "ok",
    });
    expect(new Date(body.now).toISOString()).toBe(body.now);
  } finally {
    try {
      await app?.close();
    } finally {
      await prismaSingleton.$disconnect();
    }
  }
});
