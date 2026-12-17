import { afterEach, expect } from "vitest";
import { ABORT_SIGNAL, API_URL } from "../common.ts";

export const clockUrl = `${API_URL}/virtual-clock`;
export const headers = { "content-type": "application/json" };
let original: string | undefined;

export async function preserveClock() {
  const request = await fetch(new URL("/", API_URL), { signal: ABORT_SIGNAL });
  expect(request.status).toBe(200);
  const response = await request.json();
  expect(response).toMatchObject({ env: "test", database: "mockment_test" });
  const clockRequest = await fetch(clockUrl, { signal: ABORT_SIGNAL });
  expect(clockRequest.status).toBe(200);
  const clockResponse = await clockRequest.json();
  original = clockResponse.currentDateTime;
  return original!;
}

export async function setClock(currentDateTime: string) {
  const request = await fetch(clockUrl, {
    method: "PUT",
    headers,
    body: JSON.stringify({ currentDateTime }),
    signal: ABORT_SIGNAL,
  });
  expect(request.status).toBe(200);
}

afterEach(async () => {
  if (original) {
    const request = await fetch(clockUrl, {
      method: "PUT",
      headers,
      body: JSON.stringify({ currentDateTime: original }),
      signal: ABORT_SIGNAL,
    });
    expect(request.status).toBe(200);
    original = undefined;
  }
});
