import { afterEach, expect } from "vitest";
import { createApiKey } from "../api-keys/_helpers.ts";
import { ABORT_SIGNAL, API_URL } from "../common.ts";

const ids = new Set<string>();
export const endpointUrl = `${API_URL}/webhooks/endpoints`;
export const jsonHeaders = { "content-type": "application/json" };

export function endpointFixture(
  url = `http://localhost:9999/${crypto.randomUUID()}`,
) {
  return { url, events: ["PAYMENT_CREATED"] };
}

export function trackEndpoint(id: string) {
  ids.add(id);
}

export function retainEndpoint(id: string) {
  ids.delete(id);
}

export async function createEndpoint(url?: string) {
  const key = await createApiKey();
  const input = endpointFixture(url);
  const request = await fetch(endpointUrl, {
    method: "POST",
    headers: { ...jsonHeaders, authorization: `Bearer ${key.rawKey}` },
    body: JSON.stringify(input),
    signal: ABORT_SIGNAL,
  });
  expect(request.status).toBe(201);
  const endpoint = (await request.json()) as typeof input & {
    id: string;
    secret: string;
    enabled: boolean;
  };
  trackEndpoint(endpoint.id);
  return endpoint;
}

afterEach(async () => {
  for (const id of ids) {
    const request = await fetch(`${endpointUrl}/${id}`, {
      method: "DELETE",
      signal: ABORT_SIGNAL,
    });
    expect([204, 404]).toContain(request.status);
    ids.delete(id);
  }
});
